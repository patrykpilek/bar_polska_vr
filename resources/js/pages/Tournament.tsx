import PublicLayout from '@/layouts/public-layout';

const posts = [
    {
        id: 1,
        title: 'Rywalizacja na najwyższym poziomie',
        href: '#',
        description:
            'Emocje, śmiech i zdrowa rywalizacja — tak wyglądają nasze turnieje. Zobacz, jak przebiegło ostatnie wydarzenie i kto zgarnął zwycięstwo.',
        imageUrl:
            'https://images.unsplash.com/photo-1496128858413-b36217c2ce36?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=3603&q=80',
        date: 'Mar 16, 2020',
        datetime: '2020-03-16',
        category: { title: 'Marketing', href: '#' },
        author: {
            name: 'Miłosz Rutz',
            role: 'Co-Founder / CTO',
            href: '#',
            imageUrl:
                'https://images.unsplash.com/photo-1519244703995-f4e0f30006d5?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
        },
    },
    {
        id: 2,
        title: 'How to use search engine optimization to drive sales',
        href: '#',
        description:
            'Optio sit exercitation et ex ullamco aliquid explicabo. Dolore do ut officia anim non ad eu. Magna laboris incididunt commodo elit ipsum.',
        imageUrl:
            'https://images.unsplash.com/photo-1547586696-ea22b4d4235d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=3270&q=80',
        date: 'Mar 10, 2020',
        datetime: '2020-03-10',
        category: { title: 'Sales', href: '#' },
        author: {
            name: 'Lindsay Walton',
            role: 'Front-end Developer',
            href: '#',
            imageUrl:
                'https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
        },
    },
    {
        id: 3,
        title: 'Improve your customer experience',
        href: '#',
        description:
            'Dolore commodo in nulla do nulla esse consectetur. Adipisicing voluptate velit sint adipisicing ex duis elit deserunt sint ipsum. Culpa in exercitation magna adipisicing id reprehenderit consectetur culpa eu cillum.',
        imageUrl:
            'https://images.unsplash.com/photo-1492724441997-5dc865305da7?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=3270&q=80',
        date: 'Feb 12, 2020',
        datetime: '2020-02-12',
        category: { title: 'Business', href: '#' },
        author: {
            name: 'Tom Cook',
            role: 'Director of Product',
            href: '#',
            imageUrl:
                'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
        },
    },
];

interface TournamentProps {
    canRegister?: boolean;
}

export default function Tournament({ canRegister }: TournamentProps) {
    return (
        <PublicLayout title="Turnieje" canRegister={canRegister}>
            {/* Hero section */}
            <div className="relative isolate -z-10 overflow-hidden bg-linear-to-b from-indigo-950/10 pt-14">
                <div
                    aria-hidden="true"
                    className="absolute inset-y-0 right-1/2 -z-10 -mr-96 w-[200%] origin-top-right skew-x-[-30deg] bg-gray-800/30 shadow-xl ring-1 shadow-indigo-400/10 ring-white/5 sm:-mr-80 lg:-mr-96"
                />
                <div className="mx-auto max-w-7xl px-6 py-32 sm:py-40 lg:px-8">
                    <div className="mx-auto max-w-2xl lg:max-w-4xl">
                        <h2 className="text-4xl font-semibold tracking-tight text-pretty text-white sm:text-5xl">
                            Turnieje VR
                        </h2>
                        <p className="mt-2 text-lg/8 text-gray-400">
                            Zobacz najnowsze wydarzenia i sprawdź, jak wygląda
                            rywalizacja w naszej społeczności.
                        </p>
                        <div className="mt-16 space-y-20 lg:mt-20">
                            {posts.map((post) => (
                                <article
                                    key={post.id}
                                    className="relative isolate flex flex-col gap-8 lg:flex-row"
                                >
                                    <div className="relative aspect-video sm:aspect-2/1 lg:aspect-square lg:w-64 lg:shrink-0">
                                        <img
                                            alt=""
                                            src={post.imageUrl}
                                            className="absolute inset-0 size-full rounded-2xl bg-gray-800 object-cover"
                                        />
                                        <div className="absolute inset-0 rounded-2xl inset-ring inset-ring-white/10" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-x-4 text-xs">
                                            <time
                                                dateTime={post.datetime}
                                                className="text-gray-400"
                                            >
                                                {post.date}
                                            </time>
                                            <a
                                                href={post.category.href}
                                                className="relative z-10 rounded-full bg-gray-800/60 px-3 py-1.5 font-medium text-gray-300 hover:bg-gray-800"
                                            >
                                                {post.category.title}
                                            </a>
                                        </div>
                                        <div className="group relative max-w-xl">
                                            <h3 className="mt-3 text-lg/6 font-semibold text-white group-hover:text-gray-300">
                                                <a href={post.href}>
                                                    <span className="absolute inset-0" />
                                                    {post.title}
                                                </a>
                                            </h3>
                                            <p className="mt-5 text-sm/6 text-gray-400">
                                                {post.description}
                                            </p>
                                        </div>
                                        <div className="mt-6 flex border-t border-white/10 pt-6">
                                            <div className="relative flex items-center gap-x-4">
                                                <img
                                                    alt=""
                                                    src={post.author.imageUrl}
                                                    className="size-10 rounded-full bg-gray-800"
                                                />
                                                <div className="text-sm/6">
                                                    <p className="font-semibold text-white">
                                                        <a
                                                            href={
                                                                post.author.href
                                                            }
                                                        >
                                                            <span className="absolute inset-0" />
                                                            {post.author.name}
                                                        </a>
                                                    </p>
                                                    <p className="text-gray-400">
                                                        {post.author.role}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-linear-to-t from-gray-900 sm:h-32" />
            </div>
        </PublicLayout>
    );
}
