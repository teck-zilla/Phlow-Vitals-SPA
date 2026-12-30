/**
 * EP_META & EP_TRACKS
 * Edit this file to update artwork, audio files, track metadata, lyrics, or streaming links.
 */

export const EP_META = {
  pageTitle: "VITALS EP // Vitals 5-Stop Transit Experience",
  title: "VITALS EP",
  artist: "PHLOW",
  subtitle: "5-Stop Transit Experience",
  producer: "Teck-Zilla",
  label: "Str8buttah Productions",
  lineCode: "LINE 05",
  passSerial: "NO. 005-PHLOW-VITALS",
  logoUrl: "./assets/images/orb-thumb.jpg",
  sealUrl: "./assets/images/seal-str8buttah.jpg",
  producerTags: [
    "./assets/audio/teckzillaTAG1.mp3",
    "./assets/audio/teckzillaTAG2.mp3",
    "./assets/audio/teckzillaTAG3.mp3"
  ],
  coverFrontUrl: "./assets/images/cover-front.jpg",
  coverBackUrl: "./assets/images/cover-back.jpg",
  bonusArtUrl: "./assets/images/vitals-alt.jpg",
  bonusNote: "All 5 stops stamped. Thank you for riding the full VITALS line with Phlow & Teck-Zilla — click here to open the 7-page Digital Zine.",
  zinePages: [
    {
      tag: "FRONT COVER",
      title: "PHLOW: VITALS — Collector's Zine",
      imageUrl: "./assets/images/vitals-alt.jpg",
      annotation: `A vignette of pictures chronicling different eras of my music journey.
I hope you find them interesting enough to share and keep.`
    },
    {
      tag: "PAGE 01 / 05",
      title: "Session Frame 01",
      imageUrl: "./assets/images/Phlow1.JPG",
      annotation: `Shot by Ladan
Photoshoot for Asuai Vol. 2`
    },
    {
      tag: "PAGE 02 / 05",
      title: "Session Frame 02",
      imageUrl: "./assets/images/Phlow2.JPG",
      annotation: `Shot by Ladan
Photoshoot for Asuai Vol. 2
Gear by Aerosoul Ltd.
Only a handful of the pictures ended up in the final artwork for the project`
    },
    {
      tag: "PAGE 03 / 05",
      title: "Session Frame 03",
      imageUrl: "./assets/images/Phlow3.JPG",
      annotation: `Shot by Mr Xi
My very first photoshoot for my debut EP, 'Mind Body and Phlow.'`
    },
    {
      tag: "PAGE 04 / 05",
      title: "Session Frame 04",
      imageUrl: "./assets/images/Phlow4.JPG",
      annotation: `Shot by Ladan
Photoshoot for Asuai Vol. 2
Just me playing around with Teck's Nunchucks`
    },
    {
      tag: "PAGE 05 / 05",
      title: "Session Frame 05",
      imageUrl: "./assets/images/Phlow5.JPG",
      annotation: `Shot by Mr Xi
Bear with me; this was years ago and a different time when I first started getting into the music game`
    },
    {
      tag: "BACK COVER // TRACKLIST",
      title: "VITALS EP — Back Cover & Tracklist",
      imageUrl: "./assets/images/cover-back.jpg",
      annotation: `Writer: Phlow
Music Production: Teck-Zilla
Recording engineers: Teck-Zilla and Phlow
Mixing and mastering engineer: Teck-Zilla`
    }
  ],
  links: {
    spotify: "",   // Paste your Spotify EP URL here
    apple: "",     // Paste your Apple Music EP URL here
    bandcamp: ""   // Paste your Bandcamp URL here
  },
  prelaunch: {
    enabled: false,
    testSeconds: 10,     // 10s test countdown (used when launchDateIso is empty)
    launchDateIso: ""    // Set an ISO date/time (e.g. "2027-01-15T00:00:00Z") for live launch
  }
};

export const EP_TRACKS = [
  {
    id: 0,
    slug: "artery",
    stopNumber: "01",
    shortName: "Artery",
    title: "Artery",
    timeOfNight: "19:45 DUSK",
    bpm: 84,
    durationSec: 194,
    audioUrl: "./assets/audio/01-artery.mp3",
    bgImageUrl: "./assets/images/cover-front.jpg",
    subtitle: "Warm Lagos sunset over the bridge as the evening ride pulls out of the station.",
    featuredLyric: "\"Told myself whatever it takes, with every artery...\"",
    lyricCues: [
      { time: 0, text: "\"With every lyric, I've been asking the people to feel the soul in me...\"" },
      { time: 36, text: "\"Holding back fears, I vowed to shift gears — whatever it takes, with every artery...\"" },
      { time: 78, text: "\"Turbo speed mentality, a fail-safe strategy — effort breeds success...\"" },
      { time: 122, text: "\"Stance like a rebel with a cause and a mindset aimed at the goal...\"" },
      { time: 162, text: "\"God guides me on this path — they ask what it takes to survive like breathing was the issue.\"" }
    ],
    stanzaTimes: [0, 62, 124],
    ledTrivia: [
      "ORIG. WORKING TITLE: JEAN GREY // X-MEN '97 BEAT TAPE",
      "SUBTLE LOFI DRUMS + LAYERED FILTER EFFECTS"
    ],
    story: "Artery is really me checking what is still running through me. I was thinking about where I am now, where I started, and whether I still have the same fire that got me through everything in the first place. The beat brought a lot of that emotion up and the writing was me trying to put it into words. I think by the end I realise that a lot has changed, but the thing that keeps me going is still very much there.",
    productionNote: "I made this beat (originally titled Jean Grey) for an X-Men 97-themed beat tape that I might never put out, but also gave it to Phlow to see what she could do with it. This was my attempt at creating the most moody and gloomy soundscape ever. I toned down my usual thick drums for a more subtle lofi feel and used a lot of layered sounds and filtering effects to create an ethereal and suspenseful ambiance.",
    lyrics: `With every lyric, I've been asking the people to feel the soul in me
I represent the dreamers and fighters from corners of the street
Lately I've been wondering, questioning, if I still carry the fire that had kept me surviving through that adversity
Or has the journey watered me down, that's a mystery
Like the first time I faced failure and had to find my feet
Holding back fears, I vowed to shift gears
And told myself whatever it takes, with every artery

From this day onward
I moved with that fierce energy
Turbo speed mentality, a fail-safe strategy
Effort breeds success, so if I give it my all
I'm content knowing I didn't miss this round of my call
Some people tell me that I'm chasing dreams, they threw the shade at me
Behind labels and fiends that never really phases me
Maybe inside, I've been scared of greatness
So when the spotlight shines bright it be seeming aimless

I'm striking poses awkwardly, I be fearing their judgement
And the idea of giving too much make it seem repulsive
I be shedding my skin off
through every passage
'Cause nowadays, hate seems like their favorite practice
Forget it, stance like a rebel with a cause and a mindset
Aimed at the goal, cross me, and I just might vex
1 2 heavy on the beats that I ride seh
Even if I left out and they tried sef still
Could never be me, I just need a mic and dream
God guides me on this path, this is all meant to be
The story's real, the greatest living, and it clearly missed you
They ask me what it takes to survive like breathing was the issue`,
    theme: {
      skyTop: [46, 20, 56],       // Deep twilight plum
      skyMid: [158, 62, 102],     // Sunset rose-magenta
      skyBottom: [245, 148, 92],  // Warm dusk amber
      farBuilding: "#1f132b",
      midBuilding: "#130b1c",
      windowLit: "#fbbf24",
      windowLitAlt: "#fb7185",
      accentHex: "#fbbf24",
      rainIntensity: 0,
      starsAlpha: 0.22,
      neonSigns: false,
      steamMist: false,
      speedMultiplier: 1.0
    },
    chords: [
      [53, 57, 60, 64, 67],
      [52, 55, 59, 62, 67],
      [50, 53, 57, 60, 64],
      [48, 52, 55, 59, 62]
    ]
  },
  {
    id: 1,
    slug: "baseline",
    stopNumber: "02",
    shortName: "Baseline",
    title: "Baseline",
    timeOfNight: "21:30 NIGHT",
    bpm: 88,
    durationSec: 100,
    audioUrl: "./assets/audio/02-baseline.mp3",
    bgImageUrl: "./assets/images/vitals-alt.jpg",
    subtitle: "Elevated rails cutting past glowing signs and late-night studio reflections.",
    featuredLyric: "\"Lines gave me purpose, I found it in the booth...\"",
    lyricCues: [
      { time: 0, text: "\"I didn't have to bend to pull through — lines gave me purpose in the booth...\"" },
      { time: 24, text: "\"I take life and I paint it in 3D — every line got a life, can you see me?\"" },
      { time: 52, text: "\"I never really settled for ceilings — it's the pressure made me fast...\"" },
      { time: 78, text: "\"I've been cool, stayed low, never said much — this the proof, yeah you know.\"" }
    ],
    stanzaTimes: [0, 8, 18, 28, 40, 54, 68, 82],
    ledTrivia: [
      "80S-INSPIRED GUITAR RIFF + PULSATING BASSLINE",
      "ONE-TAKE FREESTYLE SESSION // DEFAULT SETTING"
    ],
    story: "Baseline was a complete freestyle, so it is probably the closest thing on the project to me at my default setting. I was not reaching for an idea or really trying to prove anything. It is almost like checking my reading before I am fully switched on. If you wake me up, put a beat on and ask me to rap, this is somewhere close to my baseline.",
    productionNote: "This is one of my 80s music-inspired beats I made for a concept project. Here, I used a rich guitar riff with pulsating basslines and a thick drum groove. I won’t necessarily term this beat as lofi in the strict sense, but it works with the rest of the tracks and doesn't sound out of place.",
    lyrics: `Yeah yeah

I didn't have to bend to pull through
Lines gave me purpose, I found it in the booth

Thought that I would speak it out, keep it all in tune
Anyway it's either just chill, or we move
If I don't feel that, get my lick back

I just let it really bring back all the flashbacks
Funny memories don't hit back
I let 'em sit where they've been at
I just let it all just slip past

These rhymes come easy
That's the reason yet they don't believe me
I take life and I paint it in 3D
Every line got a life, can you see me?
I'm just trying to reach out
I never really settled for ceilings

Nah, I don't sit for that it's tit for tat yeah
I've been here to fit the facts yeah
It's the pressure made me fast
Never take the L, then I take it back

I don't really fake it
Never gonna break it
This is all mine, every piece I created
I've been chill, yo I never had to fake it
This or that, either way, I'm gon make it

Imma break it off
Got nothing left to prove, so I'ma leave it off
This was never made in tune so I just take it off
I've been cool, stayed low, never said much
This the proof yeah, you know`,
    theme: {
      skyTop: [14, 16, 42],       // Deep midnight indigo
      skyMid: [34, 40, 88],       // Night horizon blue
      skyBottom: [84, 52, 118],   // Violet overpass glow
      farBuilding: "#0e142d",
      midBuilding: "#080b1b",
      windowLit: "#38bdf8",
      windowLitAlt: "#f472b6",
      accentHex: "#38bdf8",
      rainIntensity: 0,
      starsAlpha: 0.6,
      neonSigns: true,
      steamMist: false,
      speedMultiplier: 1.3
    },
    chords: [
      [48, 55, 58, 62, 65],
      [53, 56, 60, 63, 67],
      [51, 55, 58, 62, 65],
      [50, 56, 59, 62, 65]
    ]
  },
  {
    id: 2,
    slug: "blast-off",
    stopNumber: "03",
    shortName: "Blast Off",
    title: "Blast Off",
    timeOfNight: "23:45 STORM",
    bpm: 82,
    durationSec: 134,
    audioUrl: "./assets/audio/03-blast-off.mp3",
    bgImageUrl: "./assets/images/cover-back.jpg",
    subtitle: "Wet asphalt, vending-machine glow, and calm precision cutting through the storm.",
    featuredLyric: "\"I took a trip, I packed a mic, forgot a passport...\"",
    lyricCues: [
      { time: 0, text: "\"I took a trip, I packed a mic, forgot a passport — watch me while I blast off...\"" },
      { time: 30, text: "\"I'm talking timeless shit — these little raps still blast strong...\"" },
      { time: 64, text: "\"I'm calm, collected, eye of the storm — my mind's protected...\"" },
      { time: 98, text: "\"I been real lost, but many times I still find my way back...\"" }
    ],
    stanzaTimes: [0, 14, 34, 42, 56, 72, 88, 104, 118],
    ledTrivia: [
      "RECORDED DURING HARD SHELL SOFT CENTER SESSIONS",
      "MINIMAL SPARSE DRUMS + VOCAL HUMS & SNAPS"
    ],
    story: "Blast Off is really about what happens once I get going again. I might take some time away, life might get busy and I might feel disconnected from music for a bit, but once I reconnect with it, the acceleration is quite quick. I remember what I love about it and that confidence starts coming back. So Blast Off is that point in the project where the energy kicks back in and I start moving.",
    productionNote: `I really can’t remember when exactly I made this, but I do remember we recorded this at the same time we were recording the Hard Shell Soft Center album, and it was one of the two tracks (the second being “Ok Ok”).

I used a lot of bright sounds for this one and some tonal sounds with vocal hums as well. As for the drums, I kept them minimal and sparse with snaps for a tight rhythm. Definitely one of my favourites, for I was able to show my versatility as a producer who can adapt.`,
    lyrics: `Blast off, blast off
Watch me while I blast off
Yeah they talk a lotta shit
But they don't seem to last long
I took a trip I packed a mic forgot a passport
But watch me blast off

That shit don't last long
Glue and glittered features just to pass for
Generation now, is it still litty?
Can we fast forward
I tryna find pocket dimensions
With no glass bongs
I'm talking timeless shit
These little raps still blast strong
Ooh wee
I took a leave of absence
Just to do me
Found a couple anecdotes
To cope through
All of it, oh O ti sun mi
I swear but I still love it truly
But adulting's been all consuming

Still I

Blast off, blast off
Watch me while I blast off
Yeah they talk some shit
But never seem to freaking last long
I took a trip I packed a mic forgot a passport
But watch me blast off

I'm calm collected
Don't fight it
I got that charm perfected
I be the type to just let it be
Take my time respect it
I write in hopes that my energy is that one
Reflected
Yeah that's that
Eye of the storm my mind's protected

I been that bitch
I cannot just sit back
And even they told me I was not
Would not believe that
This the type of yo call up my phone
Tell them I'm on it
And then I will go on proceed to shoot these shots all up on orders

I can't relate to most I'm competitive
My opinions stay relevant
More than just in development
I see
This hard grind
Resulting in my scabbed knees
Hands pressed together
And heads to sky gee

I been real lost but many times
I still find my way back
It's oscillating these funny times
Make a bitter cognac
Mixed that with lemonade
'Cause I was given lemons
This right here could mark the ending of a sermon
Yuh hear me

Blast off, blast off
Watch me while I blast off
Yeah they talk a lotta shit
But they don't seem to last long
I take a trip I packed a mic forgot a passport
But watch me blast off`,
    theme: {
      skyTop: [12, 14, 24],       // Stormy slate-indigo
      skyMid: [30, 36, 56],       // Rain haze
      skyBottom: [72, 54, 78],    // Wet neon horizon
      farBuilding: "#121722",
      midBuilding: "#090c12",
      windowLit: "#93c5fd",
      windowLitAlt: "#fcd34d",
      accentHex: "#818cf8",
      rainIntensity: 85,
      starsAlpha: 0.05,
      neonSigns: true,
      steamMist: true,
      speedMultiplier: 0.9
    },
    chords: [
      [45, 52, 55, 59, 64],
      [50, 53, 57, 60, 64],
      [43, 50, 53, 57, 62],
      [48, 52, 55, 59, 62]
    ]
  },
  {
    id: 3,
    slug: "read-me",
    stopNumber: "04",
    shortName: "Read Me",
    title: "Read Me",
    timeOfNight: "02:10 LATE",
    bpm: 78,
    durationSec: 264,
    audioUrl: "./assets/audio/04-read-me.mp3",
    bgImageUrl: "./assets/images/vitals-alt.jpg",
    subtitle: "Late-night chemistry, quiet discipline, and verses etched below the surface.",
    featuredLyric: "\"This ain't just a song to me, it's chemistry reads and notes...\"",
    lyricCues: [
      { time: 0, text: "\"These times don't come easy — I rise early to watch it all go...\"" },
      { time: 48, text: "\"This ain't just a song to me, it's chemistry reads and notes deeper in psychology...\"" },
      { time: 105, text: "\"Feels like it's engraved my chest, my heart, my mind, my soul...\"" },
      { time: 168, text: "\"I've been running, searchin' out for peace — I've been grown, you know it...\"" },
      { time: 218, text: "\"Nah I feel I'm whole again — spit until they know I'm on to them.\"" }
    ],
    stanzaTimes: [0, 22, 52, 82, 112, 148, 174, 202, 232],
    ledTrivia: [
      "WORKING TITLE: KEISHA'S KIDNEYS // SOLEMN & BLISSFUL",
      "UNFILTERED FREESTYLE // SOFT HORN PASSES OUTRO"
    ],
    story: "Read Me is probably one of the most unfiltered readings on the project. It was mostly a freestyle and the instrumental brought up a lot of what I was feeling at the time before I had even decided what the song was going to be about. I was trying to push through things in music and in life, and I think you can hear that in it. It catches me somewhere in the fog, not quite through it yet, but still trying to find my way towards the other side.",
    productionNote: `I made this beat originally for my ex-girlfriend (the original title was in her name and all), but after we broke up, I came across the beat again and didn’t want it to go to waste, so I sent it to Phlow.

The feel I was going for was solemn and blissful. From the soft chords and mellow melodic flourishes to the smooth groove arrangements, the result is pretty slick and dope. I love how I switched things off at the end with those soft horn passes, but I must say, Phlow did something incredible on this track.`,
    lyrics: `These times don't come easy no, no
I feel they don't believe me so cold
I rise early to watch it all go
They stalling while I run this so

I've been givin' all excuses like it's time to go
They don't read me yet
But still I aim for everything you know
And I hear my speakers
Tell me never touch the seeds you sow
Sit back and just watch it grow
I've been tryna climb my way up in this
Time to flip and go
I don't even know oh no
I said I would spit till they admit that I am illy with flow and if you know it, then you know
Lately I've been flippin' rhyme schemes down below
Yeah, yeah

This ain't just a song to me
It's chemistry reads and notes way deeper in psychology
Locked into beat
I've been the one who not just listens you see
I told myself back in them past nights
"Do not let this whole thing control you, my G"

Like I've been calm up under heat
Even when I'm bringin' heat
It feels ironic to me
I've been so calm but been a beast up in cages
Pullin' the walls in phases
And yeah it's fire it's dangerous
I don't fight for fame it

Feels like it's engraved my chest, my heart, my mind, my soul
And now you know it's my time, my grip
I give my all, I swear it's now, you know
It's mine to use, it's mine to hold
Just hopin' that you know it
My goal, my growth, my own, I show it
What's important, important, I know this
I've been running
I been searchin' out for peace
Just tryna hold it while I'm sullen
I've been grown, I'm grown
You know it, yeah, you know it
It's a tune, I'm opportune to really know it
I'm just showing it's like it

These times don't come easy no, no
I feel they don't believe me so cold
I rise early to watch it all go
They stalling while I run this so

All these things brings tears to my eyes
I wish that I didn't need to deal with it
I swear it's all in time, at least I think it is
All these fears should just all get in line
Now that's the thing I thought I dealt with
I drew the shortest screw, what is the drill again
Wonder if this shit's legit?

All this done in vain
I'm used to pain, like you don't know my gist
You don't know the aim
It's in my veins
I stay the coolest yeah
Trying to find my way
Pulled up the reins
Like what's the rule again
I feel like a hooligan

Nah I feel I'm whole again, whole again
Spit until they know I'm on to them
And even if they can't, I swear I will not notice them
Yeah I'll never notice them
La la la la la la la la la la la`,
    theme: {
      skyTop: [14, 24, 28],       // Deep emerald night
      skyMid: [26, 48, 46],       // Warm teal slate
      skyBottom: [68, 82, 64],    // Quiet streetlamp mist
      farBuilding: "#111e1d",
      midBuilding: "#091211",
      windowLit: "#34d399",
      windowLitAlt: "#fbbf24",
      accentHex: "#34d399",
      rainIntensity: 18,
      starsAlpha: 0.35,
      neonSigns: true,
      steamMist: true,
      speedMultiplier: 0.95
    },
    chords: [
      [50, 57, 60, 64, 67],
      [43, 47, 53, 57, 62],
      [48, 52, 55, 59, 64],
      [45, 49, 55, 58, 64]
    ]
  },
  {
    id: 4,
    slug: "ok-ok",
    stopNumber: "05",
    shortName: "Ok Ok",
    title: "Ok Ok",
    timeOfNight: "04:10 DAWN",
    bpm: 86,
    durationSec: 178,
    audioUrl: "./assets/audio/05-ok-ok.mp3",
    bgImageUrl: "./assets/images/cover-front.jpg",
    subtitle: "Final stop. Pre-dawn rose and gold break over the water as the journey settles in.",
    featuredLyric: "\"Now it paints the pain upon a canvas showing you what I am...\"",
    lyricCues: [
      { time: 0, text: "\"Okay okay, gimme space, I'll lock it — this cannot be copied...\"" },
      { time: 42, text: "\"It's never been all talk, I let these actions do my work and that's it...\"" },
      { time: 88, text: "\"The last of any breed — that's timing and precision, guy just chill...\"" },
      { time: 136, text: "\"Back in 2016 all I did was rhyming — now it paints the pain upon a canvas.\"" }
    ],
    stanzaTimes: [0, 28, 72, 98, 140],
    ledTrivia: [
      "EARLY PHLOW & TECK-ZILLA SESSION // MINIMAL LOOMING PAD",
      "WRITTEN BY PHLOW • MIXED & MASTERED BY TECK-ZILLA"
    ],
    story: "Ok Ok is me checking in with who I am now and noticing what has changed versus what is still intact. I am older, I move differently; I see certain things differently, and life looks very different from when I first started rapping. But the instinct to write, the confidence in what I can do and the way I naturally approach rap are all still there. I think it is me recognising that I have changed without necessarily losing the parts of myself that matter to me.",
    productionNote: "One of the early tracks we did, but at the time the track didn’t have a project attached to it. It’s quite a simple beat with a looming pad, prominent bassline and a solid drum with an off-beat groove to match. The verses and chorus don’t vary too much, as the idea of simplicity was at the forefront of the project.",
    lyrics: `Okay okay gimme space
I'll lock it okay
Loke Loke
Did the bar a favour, no pay
No way no way
This cannot be copied, no mate
I got no mates
How could they keep up with my pace

Off on no days
Apparently I'm used to that
It's never been all talk, I let these actions
Do my work and that's it
Say that I'm on one but I don't smoke
This high is all reactive
I could unwrap this all and still would not be outta practice
Someday I'm dropping this
Writing words just makes me better
Almost been an optimist
Knowing what I know could either
Make or break me up against
Me I like my oxygen
Catch me up on what I missed when all is clear
I'm like the wind
It's not an act
I'm confident still
That I'm the one I mean
If I don't get to snapping who will
I lowkey want to see
If anybody's tracking my skill
The last of any breed that's timing and precision guy just chill
I'm good to cover that bill
'Cause honestly the reason I've been quiet is the answer
To the question that I had when I was trying
Back in 2016 when on average all I did was rhyming
Now it paint the pain upon a canvas showing you what I am

Okay okay gimme space
I'll lock it okay
Loke Loke
Did the bar a favour, no pay
No way no way
This cannot be copied, no mate
I got no mates
How could they keep up with my pace

Stuck on old ways
Maybe not, it's all too passive
These days it's just
Hop on vibes and scroll through all the pleasure traffic
I heard when you think your time was better
Then you old and that shit
Put me through a loop 'cause 90's
Babies aren't the same as last year
Did I say last year
Add a couple more
It either stay island or get out your paddle and leave the shores
I think I did that sha, said I packed a mic and not much more
I even left my social skills around my last 3 bedroom doors
Nah I laugh a little less
Than how I used to
Swapped the contacts for a better frame of what to see through
Suddenly I am conscious that my colour is not see-through
Work a 9-5 about 4 times as hard as any see-through

Honestly the reason I've been quiet is the answer
To the question that I had when I was trying
Back in 2016 when on average yo all I did was rhyming
Now it's paint the pain upon a canvas showing you what I am`,
    theme: {
      skyTop: [34, 28, 64],       // Pre-dawn indigo
      skyMid: [132, 68, 114],     // Soft lavender-rose
      skyBottom: [248, 174, 152], // Warm peach sunrise
      farBuilding: "#251d3a",
      midBuilding: "#161124",
      windowLit: "#fda4af",
      windowLitAlt: "#fde68a",
      accentHex: "#fb7185",
      rainIntensity: 0,
      starsAlpha: 0.15,
      neonSigns: false,
      steamMist: false,
      speedMultiplier: 0.75
    },
    chords: [
      [53, 57, 60, 64, 69],
      [52, 56, 59, 62, 68],
      [45, 52, 55, 59, 64],
      [48, 55, 58, 62, 67]
    ]
  }
];
