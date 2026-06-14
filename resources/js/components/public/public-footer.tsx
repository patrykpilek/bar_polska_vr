import type { SVGProps } from 'react';

function FacebookIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
            <path
                fillRule="evenodd"
                d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
                clipRule="evenodd"
            />
        </svg>
    );
}

function YouTubeIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
            <path
                fillRule="evenodd"
                d="M19.812 5.418c.861.23 1.538.907 1.768 1.768C21.998 8.746 22 12 22 12s0 3.255-.418 4.814a2.504 2.504 0 0 1-1.768 1.768c-1.56.419-7.814.419-7.814.419s-6.255 0-7.814-.419a2.505 2.505 0 0 1-1.768-1.768C2 15.255 2 12 2 12s0-3.255.417-4.814a2.507 2.507 0 0 1 1.768-1.768C5.744 5 11.998 5 11.998 5s6.255 0 7.814.418ZM15.194 12 10 15V9l5.194 3Z"
                clipRule="evenodd"
            />
        </svg>
    );
}

const socialLinks = [
    {
        name: 'Facebook',
        href: 'https://www.facebook.com/groups/730083714780920/',
        Icon: FacebookIcon,
    },
    {
        name: 'YouTube',
        href: 'https://youtube.com/@piotrdurczak1457?si=z9DL8TpQan6pIJ_Z',
        Icon: YouTubeIcon,
    },
];

export function PublicFooter() {
    return (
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
                        Dołącz do naszej ekipy i zobacz, jak wygląda wspólne
                        granie, oglądanie i rozmowy w wirtualnym barze. Wybierz
                        Facebook lub Discord i dołącz już teraz.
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
                        {socialLinks.map(({ name, href, Icon }) => (
                            <a
                                key={name}
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-gray-400 hover:text-white"
                            >
                                <span className="sr-only">{name}</span>
                                <Icon aria-hidden="true" className="size-6" />
                            </a>
                        ))}
                    </div>
                    <p className="mt-8 text-sm/6 text-gray-400 md:order-1 md:mt-0">
                        &copy; {new Date().getFullYear()} Bar Polska VR, All
                        rights reserved. Strona stworzona przez{' '}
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
    );
}
