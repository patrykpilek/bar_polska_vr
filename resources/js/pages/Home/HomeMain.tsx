export interface HomeImages {
    firstMeetup01?: string;
    gameAmongUs?: string;
    gameAssettoCorsa?: string;
    gameBeatSaber?: string;
    gameBigscreen?: string;
    gameVegasInfinite?: string;
    bigscreenEvent01?: string;
    bigscreenEvent02?: string;
    bigscreenEvent03?: string;
    bigscreenEvent04?: string;
}

const slogans = [
    {
        title: 'Dla początkujących i weteranów',
        description:
            'Niezależnie od doświadczenia — zawsze znajdziesz u nas pomoc, inspirację i ludzi, którzy chętnie wprowadzą Cię w świat VR.',
        subtitle: 'Każdy jest mile widziany',
        dateTime: '2021-12',
    },
    {
        title: 'Pasja i wspólnota',
        description:
            'Tworzymy społeczność pasjonatów wirtualnej rzeczywistości. Spotykamy się regularnie, by razem grać, rozmawiać i odkrywać nowe możliwości VR.',
        subtitle: 'Polski bar w VR',
        dateTime: '2021-08',
    },
    {
        title: 'Gramy i oglądamy razem',
        description:
            'Organizujemy wspólne sesje gier, seanse filmowe oraz spotkania w Bigscreen, tworząc wyjątkową atmosferę wirtualnego baru.',
        subtitle: 'VR to więcej niż gry',
        dateTime: '2022-02',
    },
    {
        title: 'Spotykamy się też w realu',
        description:
            'Raz w roku organizujemy zloty na żywo, dzięki którym nasza wirtualna społeczność staje się prawdziwą ekipą.',
        subtitle: 'Nie tylko VR',
        dateTime: '2022-12',
    },
];

export function HomeMain({
    firstMeetup01,
    gameAmongUs,
    gameAssettoCorsa,
    gameBeatSaber,
    gameBigscreen,
    gameVegasInfinite,
    bigscreenEvent01,
    bigscreenEvent02,
    bigscreenEvent03,
    bigscreenEvent04,
}: HomeImages) {
    return (
        <>
            {/* Hero section */}
            <div className="relative isolate -z-10 overflow-hidden bg-linear-to-b from-indigo-950/10 pt-14">
                <div
                    aria-hidden="true"
                    className="absolute inset-y-0 right-1/2 -z-10 -mr-96 w-[200%] origin-top-right skew-x-[-30deg] bg-muted/40 shadow-xl ring-1 shadow-indigo-400/10 ring-border sm:-mr-80 lg:-mr-96"
                />
                <div className="mx-auto max-w-7xl px-6 py-32 sm:py-40 lg:px-8">
                    <div className="mx-auto max-w-2xl lg:mx-0 lg:grid lg:max-w-none lg:grid-cols-2 lg:gap-x-16 lg:gap-y-8 xl:grid-cols-1 xl:grid-rows-1 xl:gap-x-8">
                        <h1 className="max-w-2xl text-5xl font-semibold tracking-tight text-balance text-foreground sm:text-7xl lg:col-span-2 xl:col-auto">
                            <span className="text-red-500">"</span>{' '}
                            <span className="text-foreground">Bar</span>{' '}
                            <span className="text-red-500">Polska VR </span>"
                            <br />
                            <span className="inline-block pt-6 text-foreground">
                                najlepszy polski bar w wirtualnym swiecie
                            </span>
                        </h1>
                        <div className="mt-6 max-w-xl lg:mt-0 xl:col-end-1 xl:row-start-1">
                            <p className="text-lg font-medium text-pretty text-muted-foreground sm:text-xl/8">
                                Społeczność VR. Nowe światy. Prawdziwe emocje.
                                Razem gramy, oglądamy filmy i spotykamy się.
                                Dołącz do naszej społeczności graczy VR i odkryj
                                nowe wymiary rozrywki w wirtualnym świecie.
                            </p>
                        </div>
                        <img
                            alt="firstMeetup01"
                            src={firstMeetup01}
                            className="mt-10 aspect-6/5 w-full max-w-lg rounded-2xl object-cover outline-1 -outline-offset-1 outline-border sm:mt-16 lg:mt-0 lg:max-w-none xl:row-span-2 xl:row-end-2 xl:mt-36"
                        />
                    </div>
                </div>
                <div className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-linear-to-t from-background sm:h-32" />
            </div>

            {/* Timeline section */}
            <div className="mx-auto -mt-8 max-w-7xl px-6 lg:px-8">
                <div className="mx-auto grid max-w-2xl grid-cols-1 gap-8 overflow-hidden lg:mx-0 lg:max-w-none lg:grid-cols-4">
                    {slogans.map((item) => (
                        <div key={item.title}>
                            <time
                                dateTime={item.dateTime}
                                className="flex items-center text-sm/6 font-semibold text-indigo-400"
                            >
                                <svg
                                    viewBox="0 0 4 4"
                                    aria-hidden="true"
                                    className="mr-4 size-1 flex-none"
                                >
                                    <circle
                                        r={2}
                                        cx={2}
                                        cy={2}
                                        fill="currentColor"
                                    />
                                </svg>
                                {item.subtitle}
                                <div
                                    aria-hidden="true"
                                    className="absolute -ml-2 h-px w-screen -translate-x-full bg-border sm:-ml-4 lg:static lg:-mr-6 lg:ml-8 lg:w-auto lg:flex-auto lg:translate-x-0"
                                />
                            </time>
                            <p className="mt-6 text-lg/8 font-semibold tracking-tight text-foreground">
                                {item.title}
                            </p>
                            <p className="mt-1 text-base/7 text-muted-foreground">
                                {item.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Logo cloud */}
            <div className="mx-auto mt-32 max-w-7xl sm:mt-40 sm:px-6 lg:px-8">
                <div className="relative isolate overflow-hidden bg-card text-card-foreground px-6 py-24 text-center after:pointer-events-none after:absolute after:inset-0 after:inset-ring after:inset-ring-border sm:rounded-3xl sm:px-16 after:sm:rounded-3xl">
                    <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                        Nasze ulubione gry VR
                    </h2>
                    <p className="mx-auto mt-6 max-w-xl text-lg/8 text-muted-foreground">
                        To właśnie w tych tytułach spędzamy najwięcej czasu — od
                        imprezowych hitów po wspólne seanse i wyścigi. Zobacz,
                        co najczęściej odpalamy razem.
                    </p>
                    <div className="mx-auto mt-20 grid max-w-lg grid-cols-4 items-center gap-x-8 gap-y-12 sm:max-w-xl sm:grid-cols-6 sm:gap-x-10 sm:gap-y-14 lg:max-w-4xl lg:grid-cols-5">
                        <img
                            alt="beat_saber"
                            src={gameBeatSaber}
                            width={158}
                            height={48}
                            className="col-span-2 max-h-12 w-full object-contain lg:col-span-1"
                        />
                        <img
                            alt="bigscreen"
                            src={gameBigscreen}
                            width={158}
                            height={48}
                            className="col-span-2 max-h-12 w-full object-contain lg:col-span-1"
                        />
                        <img
                            alt="assetto_corsa"
                            src={gameAssettoCorsa}
                            width={158}
                            height={48}
                            className="col-span-2 max-h-12 w-full object-contain lg:col-span-1"
                        />
                        <img
                            alt="among_us"
                            src={gameAmongUs}
                            width={158}
                            height={48}
                            className="col-span-2 max-h-12 w-full object-contain sm:col-start-2 lg:col-span-1"
                        />
                        <img
                            alt="vegas_infinite"
                            src={gameVegasInfinite}
                            width={158}
                            height={48}
                            className="col-span-2 col-start-2 max-h-12 w-full object-contain sm:col-start-auto lg:col-span-1"
                        />
                    </div>
                    <div
                        aria-hidden="true"
                        className="absolute -top-24 right-0 -z-10 transform-gpu blur-3xl"
                    >
                        <div
                            style={{
                                clipPath:
                                    'polygon(73.6% 51.7%, 91.7% 11.8%, 100% 46.4%, 97.4% 82.2%, 92.5% 84.9%, 75.7% 64%, 55.3% 47.5%, 46.5% 49.4%, 45% 62.9%, 50.3% 87.2%, 21.3% 64.1%, 0.1% 100%, 5.4% 51.1%, 21.4% 63.9%, 58.9% 0.2%, 73.6% 51.7%)',
                            }}
                            className="aspect-1404/767 w-351 bg-linear-to-r from-[#80caff] to-[#4f46e5] opacity-25"
                        />
                    </div>
                </div>
            </div>

            {/* People section */}
            <div className="mt-32 overflow-hidden sm:mt-40">
                <div className="mx-auto max-w-7xl px-6 lg:flex lg:px-8">
                    <div className="mx-auto grid max-w-2xl grid-cols-1 gap-x-12 gap-y-16 lg:mx-0 lg:max-w-none lg:min-w-full lg:flex-none lg:gap-y-8">
                        <div className="lg:col-end-1 lg:w-full lg:max-w-lg lg:pb-8">
                            <h2 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                                Poznaj ludzi z Bar Polska VR
                            </h2>
                            <p className="mt-6 text-xl/8 text-muted-foreground">
                                Za każdym spotkaniem stoją ludzie, którzy tworzą
                                ten klimat — od wspólnych gier i filmów po
                                rozmowy, które ciągną się godzinami a czasami do
                                samego rana.
                            </p>
                            <p className="mt-6 text-base/7 text-muted-foreground">
                                Nieważne, czy wpadasz na chwilę, czy zostajesz
                                na dłużej — niezależnie od tego, czy spotykamy
                                się w grze, na filmie czy w realu, szybko
                                poczujesz, że jesteś częścią ekipy. A jak to w
                                każdej dobrej ekipie — dramy też się znajdą.
                            </p>
                        </div>
                        <div className="flex flex-wrap items-start justify-end gap-6 sm:gap-8 lg:contents">
                            <div className="w-0 flex-auto lg:ml-auto lg:w-auto lg:flex-none lg:self-end">
                                <img
                                    alt="bigscreenEvent02"
                                    src={bigscreenEvent02}
                                    className="aspect-7/5 w-148 max-w-none rounded-2xl bg-muted object-cover max-sm:w-120"
                                />
                            </div>
                            <div className="contents lg:col-span-2 lg:col-end-2 lg:ml-auto lg:flex lg:w-148 lg:items-start lg:justify-end lg:gap-x-8">
                                <div className="order-first flex w-64 flex-none justify-end self-end max-sm:w-40 lg:w-auto">
                                    <img
                                        alt="bigscreenEvent04"
                                        src={bigscreenEvent04}
                                        className="aspect-4/3 w-[24rem] max-w-none flex-none rounded-2xl bg-muted object-cover"
                                    />
                                </div>
                                <div className="flex w-96 flex-auto justify-end lg:w-auto lg:flex-none">
                                    <img
                                        alt="bigscreenEvent01"
                                        src={bigscreenEvent01}
                                        className="aspect-7/5 w-148 max-w-none flex-none rounded-2xl bg-muted object-cover max-sm:w-120"
                                    />
                                </div>
                                <div className="hidden sm:block sm:w-0 sm:flex-auto lg:w-auto lg:flex-none">
                                    <img
                                        alt="bigscreenEvent03"
                                        src={bigscreenEvent03}
                                        className="aspect-4/3 w-[24rem] max-w-none rounded-2xl bg-muted object-cover"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Community CTA section */}
            <div className="mx-auto mt-32 max-w-7xl px-6 sm:mt-40 lg:px-8">
                <div className="relative isolate overflow-hidden bg-muted/40 px-6 py-24 text-center inset-ring inset-ring-border sm:rounded-3xl sm:px-16">
                    <hgroup>
                        <h2 className="text-base/7 font-semibold text-indigo-400">
                            Dołącz do społeczności
                        </h2>
                        <p className="mt-2 text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl">
                            Twoje miejsce w VR czeka na Ciebie.
                        </p>
                    </hgroup>
                    <p className="mx-auto mt-6 max-w-xl text-lg/8 text-pretty text-muted-foreground">
                        Dołącz do naszej ekipy i zobacz, jak wygląda wspólne
                        granie, oglądanie i rozmowy w wirtualnym barze. Wybierz
                        Facebook lub Discord i dołącz już teraz.
                    </p>
                    <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-4">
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
            </div>
        </>
    );
}
