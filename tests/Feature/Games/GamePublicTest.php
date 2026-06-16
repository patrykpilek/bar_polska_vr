<?php

use App\Actions\Games\ApproveGame;
use App\Enums\GameCategory;
use App\Enums\GameStatus;
use App\Enums\MembershipStatus;
use App\Http\Middleware\HandleInertiaRequests;
use App\Models\Game;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    // Stub Vite so page-render assertions don't depend on a built frontend;
    // these tests verify the controller's Inertia contract, not the assets.
    $this->withoutVite();

    $this->seed(RolesAndPermissionsSeeder::class);
});

it('shows only approved games on the public index', function () {
    Game::factory()->approved()->create();
    Game::factory()->pending()->create();

    $this->get(route('games.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Games/Index')
            ->has('games.data', 1)
            ->has('games.data.0.members_count')
            ->has('games.data.0.category')
            ->has('games.data.0.creator.role')
        );
});

it('still renders a game whose creator was soft-deleted', function () {
    $creator = User::factory()->create(['name' => 'Deleted Creator']);
    Game::factory()->approved()->create(['created_by' => $creator->id]);
    $creator->delete();

    $this->get(route('games.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->has('games.data', 1)
            ->where('games.data.0.creator.name', 'Deleted Creator')
            ->where('games.data.0.creator.role', 'User')
        );
});

it('labels the creator role on the public index', function () {
    $creator = User::factory()->create();
    $creator->assignRole('moderator');
    Game::factory()->approved()->create(['created_by' => $creator->id]);

    $this->get(route('games.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('games.data.0.creator.role', 'Moderator')
        );
});

it('returns 404 for a non-approved game to a guest', function () {
    $game = Game::factory()->pending()->create();

    $this->get(route('games.show', $game))->assertNotFound();
});

it('shows an approved game', function () {
    $game = Game::factory()->approved()->create();

    $this->get(route('games.show', $game))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Games/Show')
            ->where('game.slug', $game->slug)
        );
});

it('counts the creator as a member and flags them as moderator', function () {
    Storage::fake('public');
    $game = Game::factory()->pending()->withCover()->create();
    $regular = User::factory()->create(['name' => 'Regular Member']);

    app(ApproveGame::class)($game, User::factory()->create());
    $game->memberships()->create([
        'user_id' => $regular->id,
        'status' => MembershipStatus::Approved,
        'requested_at' => now(),
        'approved_at' => now(),
    ]);

    $this->get(route('games.show', $game))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->where('game.members_count', 2));

    $members = $this->get(route('games.show', $game), [
        'X-Inertia' => true,
        'X-Inertia-Version' => app(HandleInertiaRequests::class)->version(request()),
        'X-Inertia-Partial-Component' => 'Games/Show',
        'X-Inertia-Partial-Data' => 'members',
    ])->json('props.members');

    $creatorRow = collect($members)->firstWhere('id', $game->created_by);
    $regularRow = collect($members)->firstWhere('id', $regular->id);

    expect($members)->toHaveCount(2)
        ->and($creatorRow['is_moderator'])->toBeTrue()
        ->and($regularRow['is_moderator'])->toBeFalse();
});

it('lets the creator view their own pending game', function () {
    $user = User::factory()->create();
    $game = Game::factory()->pending()->create(['created_by' => $user->id]);

    $this->actingAs($user)->get(route('games.show', $game))->assertSuccessful();
});

it('lets an authenticated user suggest a game as pending', function () {
    Storage::fake('public');
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('games.store'), [
            'name' => 'My VR Game',
            'category' => GameCategory::Shooter->value,
            'cover' => UploadedFile::fake()->image('cover.jpg'),
        ])
        ->assertRedirect(route('games.index'));

    $game = Game::first();

    expect($game->status)->toBe(GameStatus::Pending)
        ->and($game->created_by)->toBe($user->id)
        ->and($game->category)->toBe(GameCategory::Shooter);
});

it('rejects an invalid category when suggesting', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('games.store'), [
            'name' => 'X',
            'category' => 'not-a-category',
        ])
        ->assertSessionHasErrors('category');
});

it('requires authentication to suggest a game', function () {
    $this->post(route('games.store'), ['name' => 'X'])
        ->assertRedirect(route('login'));
});

it('rejects an invalid youtube link when suggesting', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('games.store'), [
            'name' => 'X',
            'video_links' => ['https://example.com/nope'],
        ])
        ->assertSessionHasErrors('video_links.0');
});

it('lets the owner update their own pending suggestion', function () {
    $user = User::factory()->create();
    $game = Game::factory()->pending()->create(['created_by' => $user->id]);

    $this->actingAs($user)
        ->put(route('games.update', $game), ['name' => 'Renamed'])
        ->assertRedirect();

    expect($game->refresh()->name)->toBe('Renamed');
});

it('forbids a non-owner from updating a suggestion', function () {
    $game = Game::factory()->pending()->create(['created_by' => User::factory()->create()->id]);
    $stranger = User::factory()->create();

    $this->actingAs($stranger)
        ->put(route('games.update', $game), ['name' => 'Hijacked'])
        ->assertForbidden();
});

it('forbids the owner from updating once approved', function () {
    $user = User::factory()->create();
    $game = Game::factory()->approved()->create(['created_by' => $user->id]);

    $this->actingAs($user)
        ->put(route('games.update', $game), ['name' => 'Changed'])
        ->assertForbidden();
});

it('lets a user join and leave interest in a game', function () {
    $user = User::factory()->create();
    $game = Game::factory()->approved()->create();

    $this->actingAs($user)->post(route('games.interest', $game))->assertRedirect();
    expect($game->interestedUsers()->count())->toBe(1);

    $this->actingAs($user)->post(route('games.interest', $game))->assertRedirect();
    expect($game->interestedUsers()->count())->toBe(0);
});

it('does not allow interest on a non-approved game', function () {
    $user = User::factory()->create();
    $game = Game::factory()->pending()->create();

    $this->actingAs($user)->post(route('games.interest', $game))->assertNotFound();
});
