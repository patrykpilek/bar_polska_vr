<?php

use Inertia\Testing\AssertableInertia as Assert;

test('home page renders successfully', function () {
    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Home/Index')
            ->has('canRegister')
            ->has('logoMain')
            ->has('firstMeetup01')
        );
});
