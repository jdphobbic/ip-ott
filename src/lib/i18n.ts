import type { UiLang } from "@/types/ott";

export const UI_LANGUAGES: { code: UiLang; label: string; native: string }[] = [
  { code: "en", label: "English", native: "EN" },
  { code: "ta", label: "Tamil", native: "தமிழ்" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "te", label: "Telugu", native: "తెలుగు" },
];

type Dictionary = {
  nav: {
    home: string;
    anime: string;
    manga: string;
    podcasts: string;
    news: string;
    effectsOn: string;
    effectsOff: string;
  };
  hero: {
    play: string;
    moreInfo: string;
    addToList: string;
    inList: string;
    featured: string;
  };
  rows: {
    continueWatching: string;
    newEpisodes: string;
    trending: string;
    top10: string;
    becauseYouWatched: string;
    newChapters: string;
    latestPodcasts: string;
    breakingNews: string;
  };
  intro: {
    tapToEnter: string;
    subtitle: string;
    enterMuted: string;
  };
  common: {
    stage1Badge: string;
    audioTracks: string;
    close: string;
  };
};

export const DICTIONARY: Record<UiLang, Dictionary> = {
  en: {
    nav: {
      home: "Home",
      anime: "Anime",
      manga: "Manga",
      podcasts: "Podcasts",
      news: "News",
      effectsOn: "Effects On",
      effectsOff: "Effects Off",
    },
    hero: {
      play: "Play Now",
      moreInfo: "More Info",
      addToList: "Add to List",
      inList: "In Watchlist",
      featured: "Featured Premiere",
    },
    rows: {
      continueWatching: "Continue Watching",
      newEpisodes: "New Episodes",
      trending: "Trending in India",
      top10: "Top 10 Today",
      becauseYouWatched: "Because You Watched",
      newChapters: "New Manga Chapters",
      latestPodcasts: "Latest Podcasts",
      breakingNews: "Breaking News",
    },
    intro: {
      tapToEnter: "Tap to Enter",
      subtitle: "Ignite volcanic audio & visual engine",
      enterMuted: "Enter silently",
    },
    common: {
      stage1Badge: "STAGE 1 • DESIGN & ENGINE",
      audioTracks: "Audio & Subtitles",
      close: "Close",
    },
  },
  ta: {
    nav: {
      home: "முகப்பு",
      anime: "அனிமே",
      manga: "மங்கா",
      podcasts: "பாட்காஸ்ட்",
      news: "செய்திகள்",
      effectsOn: "எஃபெக்ட்ஸ் ஆன்",
      effectsOff: "எஃபெக்ட்ஸ் ஆஃப்",
    },
    hero: {
      play: "இப்போது இயக்கு",
      moreInfo: "மேலும் தகவல்",
      addToList: "பட்டியலில் சேர்",
      inList: "பட்டியலில் உள்ளது",
      featured: "சிறப்பு வெளியீடு",
    },
    rows: {
      continueWatching: "தொடர்ந்து பாருங்கள்",
      newEpisodes: "புதிய அத்தியாயங்கள்",
      trending: "இந்தியாவில் பிரபலம்",
      top10: "இன்றைய டாப் 10",
      becauseYouWatched: "நீங்கள் பார்த்ததால்",
      newChapters: "புதிய மங்கா பகுதிகள்",
      latestPodcasts: "புதிய பாட்காஸ்ட்கள்",
      breakingNews: "முக்கிய செய்திகள்",
    },
    intro: {
      tapToEnter: "உள்ளே செல்ல தட்டவும்",
      subtitle: "எரிமலை ஒலி & காட்சி அமைப்பைத் தொடங்குக",
      enterMuted: "ஒலியின்றி உள்ளே செல்",
    },
    common: {
      stage1Badge: "நிலை 1 • வடிவமைப்பு & இயந்திரம்",
      audioTracks: "ஒலி & துணைத் தலைப்புகள்",
      close: "மூடு",
    },
  },
  hi: {
    nav: {
      home: "होम",
      anime: "एनीमे",
      manga: "मांगा",
      podcasts: "पॉडकास्ट",
      news: "समाचार",
      effectsOn: "इफेक्ट्स चालू",
      effectsOff: "इफेक्ट्स बंद",
    },
    hero: {
      play: "अभी चलाएं",
      moreInfo: "अधिक जानकारी",
      addToList: "लिस्ट में जोड़ें",
      inList: "वॉचलिस्ट में है",
      featured: "विशेष प्रीमियर",
    },
    rows: {
      continueWatching: "देखना जारी रखें",
      newEpisodes: "नए एपिसोड",
      trending: "भारत में ट्रेंडिंग",
      top10: "आज के टॉप 10",
      becauseYouWatched: "क्योंकि आपने देखा",
      newChapters: "नए मांगा अध्याय",
      latestPodcasts: "नवीनतम पॉडकास्ट",
      breakingNews: "ब्रेकिंग न्यूज़",
    },
    intro: {
      tapToEnter: "प्रवेश करने के लिए टैप करें",
      subtitle: "वॉल्केनिक ऑडियो और विज़ुअल इंजन शुरू करें",
      enterMuted: "बिना ध्वनि प्रवेश करें",
    },
    common: {
      stage1Badge: "चरण 1 • डिज़ाइन और इंजन",
      audioTracks: "ऑडियो और सबटाइटल",
      close: "बंद करें",
    },
  },
  te: {
    nav: {
      home: "హోమ్",
      anime: "యానిమే",
      manga: "మాంగా",
      podcasts: "పాడ్‌కాస్ట్‌లు",
      news: "వార్తలు",
      effectsOn: "ఎఫెక్ట్స్ ఆన్",
      effectsOff: "ఎఫెక్ట్స్ ఆఫ్",
    },
    hero: {
      play: "ఇప్పుడు ప్లే చేయి",
      moreInfo: "మరింత సమాచారం",
      addToList: "జాబితాలో చేర్చు",
      inList: "వాచ్‌లిస్ట్‌లో ఉంది",
      featured: "ప్రత్యేక ప్రదర్శన",
    },
    rows: {
      continueWatching: "చూడటం కొనసాగించండి",
      newEpisodes: "కొత్త ఎపిసోడ్‌లు",
      trending: "భారతదేశంలో ట్రెండింగ్",
      top10: "నేటి టాప్ 10",
      becauseYouWatched: "మీరు చూసిన దాని ఆధారంగా",
      newChapters: "కొత్త మాంగా అధ్యాయాలు",
      latestPodcasts: "తాజా పాడ్‌కాస్ట్‌లు",
      breakingNews: "బ్రేకింగ్ న్యూస్",
    },
    intro: {
      tapToEnter: "ప్రవేశించడానికి నొక్కండి",
      subtitle: "అగ్ని-నీటి ఆడియో & విజువల్ ఇంజిన్ ప్రారంభించండి",
      enterMuted: "శబ్దం లేకుండా ప్రవేశించండి",
    },
    common: {
      stage1Badge: "దశ 1 • డిజైన్ & ఇంజిన్",
      audioTracks: "ఆడియో & సబ్‌టైటిల్స్",
      close: "మూసివేయి",
    },
  },
};
