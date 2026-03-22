import { Dialog, DialogPanel } from '@headlessui/react';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { home, dashboard, login, register } from '@/routes';

const navigation = [
    { name: 'Główna', href: '#' },
    { name: 'Turnieje', href: '#' },
    { name: 'Spotkania', href: '#' },
    { name: 'Gry', href: '#' },
    { name: 'Poradniki', href: '#' },
];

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

const footer = {
    social: [
        {
            name: 'Facebook',
            href: 'https://www.facebook.com/groups/730083714780920/',
            icon: (props: any) => (
                <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
                    <path
                        fillRule="evenodd"
                        d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
                        clipRule="evenodd"
                    />
                </svg>
            ),
        },

        {
            name: 'YouTube',
            href: 'https://youtube.com/@piotrdurczak1457?si=z9DL8TpQan6pIJ_Z',
            icon: (props: any) => (
                <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
                    <path
                        fillRule="evenodd"
                        d="M19.812 5.418c.861.23 1.538.907 1.768 1.768C21.998 8.746 22 12 22 12s0 3.255-.418 4.814a2.504 2.504 0 0 1-1.768 1.768c-1.56.419-7.814.419-7.814.419s-6.255 0-7.814-.419a2.505 2.505 0 0 1-1.768-1.768C2 15.255 2 12 2 12s0-3.255.417-4.814a2.507 2.507 0 0 1 1.768-1.768C5.744 5 11.998 5 11.998 5s6.255 0 7.814.418ZM15.194 12 10 15V9l5.194 3Z"
                        clipRule="evenodd"
                    />
                </svg>
            ),
        },
    ],
};

interface TournamentProps {
    canRegister?: boolean;
    logoMain?: string;
}

export default function Tournament({ canRegister, logoMain }: TournamentProps) {
    const { auth } = usePage().props;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <>
            <Head title="Turnieje"></Head>

            <div className="bg-gray-900">
                <header className="absolute inset-x-0 top-0 z-50">
                    <nav
                        aria-label="Global"
                        className="mx-auto flex max-w-7xl items-center justify-between p-6 lg:px-8"
                    >
                        <div className="flex lg:flex-1">
                            <Link href={home()} className="-m-1.5 p-1.5">
                                <span className="sr-only">Bar Polska VR</span>
                                <img
                                    alt="Bar_Polska_VR_Logo"
                                    src={logoMain}
                                    className="h-8 w-auto"
                                />
                            </Link>
                        </div>
                        <div className="flex lg:hidden">
                            <button
                                type="button"
                                onClick={() => setMobileMenuOpen(true)}
                                className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5 text-gray-200"
                            >
                                <span className="sr-only">Open main menu</span>
                                <Bars3Icon
                                    aria-hidden="true"
                                    className="size-6"
                                />
                            </button>
                        </div>
                        <div className="hidden lg:flex lg:gap-x-12">
                            {navigation.map((item) => (
                                <a
                                    key={item.name}
                                    href={item.href}
                                    className="text-sm/6 font-semibold text-white"
                                >
                                    {item.name}
                                </a>
                            ))}
                        </div>
                        <div className="hidden gap-4 lg:flex lg:flex-1 lg:justify-end">
                            {auth.user ? (
                                <Link
                                    href={dashboard()}
                                    className="text-sm/6 font-semibold text-white"
                                >
                                    Twój Panel
                                </Link>
                            ) : (
                                <>
                                    {canRegister && (
                                        <Link
                                            href={register()}
                                            className="text-sm/6 font-semibold text-white"
                                        >
                                            Rejestracja
                                        </Link>
                                    )}
                                    <Link
                                        href={login()}
                                        className="text-sm/6 font-semibold text-white"
                                    >
                                        Zaloguj się{' '}
                                        <span aria-hidden="true">&rarr;</span>
                                    </Link>
                                </>
                            )}
                        </div>
                    </nav>

                    <Dialog
                        open={mobileMenuOpen}
                        onClose={setMobileMenuOpen}
                        className="lg:hidden"
                    >
                        <div className="fixed inset-0 z-50" />
                        <DialogPanel className="fixed inset-y-0 right-0 z-50 w-full overflow-y-auto bg-gray-900 p-6 sm:max-w-sm sm:ring-1 sm:ring-gray-100/10">
                            <div className="flex items-center justify-between">
                                <Link href={home()} className="-m-1.5 p-1.5">
                                    <span className="sr-only">
                                        Bar Polska VR
                                    </span>
                                    <img
                                        alt="Bar_Polska_VR_Logo"
                                        src={logoMain}
                                        className="h-8 w-auto"
                                    />
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="-m-2.5 rounded-md p-2.5 text-gray-200"
                                >
                                    <span className="sr-only">Close menu</span>
                                    <XMarkIcon
                                        aria-hidden="true"
                                        className="size-6"
                                    />
                                </button>
                            </div>
                            <div className="mt-6 flow-root">
                                <div className="-my-6 divide-y divide-white/10">
                                    <div className="space-y-2 py-6">
                                        {navigation.map((item) => (
                                            <a
                                                key={item.name}
                                                href={item.href}
                                                className="-mx-3 block rounded-lg px-3 py-2 text-base/7 font-semibold text-white hover:bg-white/5"
                                            >
                                                {item.name}
                                            </a>
                                        ))}
                                    </div>
                                    <div className="py-6">
                                        {auth.user ? (
                                            <Link
                                                href={dashboard()}
                                                className="-mx-3 block rounded-lg px-3 py-2.5 text-base/7 font-semibold text-white hover:bg-white/5"
                                            >
                                                Twój Panel
                                            </Link>
                                        ) : (
                                            <>
                                                {canRegister && (
                                                    <Link
                                                        href={register()}
                                                        className="-mx-3 block rounded-lg px-3 py-2.5 text-base/7 font-semibold text-white hover:bg-white/5"
                                                    >
                                                        Rejestracja
                                                    </Link>
                                                )}
                                                <Link
                                                    href={login()}
                                                    className="-mx-3 block rounded-lg px-3 py-2.5 text-base/7 font-semibold text-white hover:bg-white/5"
                                                >
                                                    Zaloguj się
                                                </Link>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </DialogPanel>
                    </Dialog>
                </header>

                <main className="isolate">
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
                                    Zobacz najnowsze wydarzenia i sprawdź, jak
                                    wygląda rywalizacja w naszej społeczności.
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
                                                        href={
                                                            post.category.href
                                                        }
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
                                                            src={
                                                                post.author
                                                                    .imageUrl
                                                            }
                                                            className="size-10 rounded-full bg-gray-800"
                                                        />
                                                        <div className="text-sm/6">
                                                            <p className="font-semibold text-white">
                                                                <a
                                                                    href={
                                                                        post
                                                                            .author
                                                                            .href
                                                                    }
                                                                >
                                                                    <span className="absolute inset-0" />
                                                                    {
                                                                        post
                                                                            .author
                                                                            .name
                                                                    }
                                                                </a>
                                                            </p>
                                                            <p className="text-gray-400">
                                                                {
                                                                    post.author
                                                                        .role
                                                                }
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
                </main>

                {/* Footer */}
                <footer className="bg-gray-900">
                    <div className="mx-auto max-w-7xl px-6 py-16 sm:py-24 lg:px-8 lg:py-32">
                        <div className="mx-auto max-w-2xl text-center">
                            <hgroup>
                                <h2 className="text-base/7 font-semibold text-indigo-400">
                                    Wpadaj do baru
                                </h2>
                                <p className="mt-2 text-4xl font-semibold tracking-tight text-balance text-white sm:text-5xl">
                                    Twoje miejsce w VR czeka na Ciebie.
                                </p>
                            </hgroup>
                            <p className="mx-auto mt-6 max-w-xl text-lg/8 text-pretty text-gray-400">
                                Dołącz do naszej ekipy i zobacz, jak wygląda
                                wspólne granie, oglądanie i rozmowy w wirtualnym
                                barze. Wybierz Facebook lub Discord i dołącz już
                                teraz.
                            </p>
                            <div className="mt-8 flex justify-center gap-x-6">
                                <a
                                    href="https://www.facebook.com/groups/730083714780920/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="rounded-md bg-indigo-500 px-3.5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                                >
                                    Dołącz na Facebooku
                                </a>
                                <a
                                    href="https://discord.gg/TjNjtWJx"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="rounded-md bg-indigo-500 px-3.5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                                >
                                    Dołącz na Discordzie
                                </a>
                            </div>
                        </div>
                        <div className="mt-12 border-t border-white/10 pt-8 md:flex md:items-center md:justify-between">
                            <div className="flex gap-x-6 md:order-2">
                                {footer.social.map((item) => (
                                    <a
                                        key={item.name}
                                        href={item.href}
                                        className="text-gray-400 hover:text-white"
                                    >
                                        <span className="sr-only">
                                            {item.name}
                                        </span>
                                        <item.icon
                                            aria-hidden="true"
                                            className="size-6"
                                        />
                                    </a>
                                ))}
                            </div>
                            <p className="mt-8 text-sm/6 text-gray-400 md:order-1 md:mt-0">
                                &copy; {new Date().getFullYear()} Bar Polska VR,
                                All rights reserved. Strona stworzona przez{' '}
                                <a
                                    href="mailto:patryk.pilek@gmail.com"
                                    className="hover:text-indigo-500"
                                >
                                    Patryk Pilek
                                </a>
                            </p>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
