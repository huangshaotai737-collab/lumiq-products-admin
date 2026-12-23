// Generated from contracts/ by scripts/sync-platform-contracts.mjs. Do not edit.
import type {Locale} from './core';
import type {MessageTree} from './content';

// Each row holds the approved display value followed by the exact older defaults.
// A different saved value, including a deliberate blank, stays with its editor.
const updates: Record<Locale, Record<string, string[]>> = {
  "zh-hant": {
    "HomeRefresh.experienceBody": ["", "點選房間裡的產品，看看它能怎麼幫忙。", "從日常片刻到珍貴回憶，LUMIQ 將學習、玩樂與相聚時光交織在一起。"],
    "HomeRefresh.hero1": ["記得你的日常，", "讓智慧"],
    "HomeRefresh.hero2": ["", "融入生活，"],
    "HomeRefresh.hero3": ["陪伴你的成長。", "讓家人更親近。"],
    "HomeRefresh.heroBody": ["從互動故事、角色朋友，到日常陪伴，\n探索屬於你與家人的 LUMIQ。", "從互動故事、角色朋友，到日常陪伴，探索屬於你與家人的 LUMIQ。", "放學後一起讀故事，記得下一次約會，或安排全家人的晚餐。", "為學習、想像與日常陪伴而設計，與每個家庭一同成長。"],
    "HomeRefresh.olaKicker": ["LUMIQ，走進你的生活", "認識你的專屬夥伴"],
    "HomeRefresh.brandTitle": ["一個人的片刻，", "同一個家，"],
    "HomeRefresh.brandAccent": ["一家人的陪伴。", "各自的生活節奏。"],
    "HomeRefresh.brandBody": ["從故事到日常，讓每個你在乎的時刻，都有陪伴。", "LumiqOla 為成人與長輩構思，以日常對話與提醒，陪伴各自的生活步調。", "每個家庭都有自己的步調。讓 OLA 陪你學習、交流，也陪伴日常中每個細微時刻。"],
    "HomeRefresh.meetOla": ["探索 LUMIQ 系列", "認識 LumiqOla", "認識 OLA"],
    "HomeRefresh.rhythms.learn.title": ["一起探索", "對話", "學習"],
    "HomeRefresh.rhythms.learn.body": ["陪孩子走進故事", "聊聊今天發生的事。", "讓好奇心帶路，在探索中建立自信。"],
    "HomeRefresh.rhythms.learn.alt": ["親子一起使用閱讀平板", "成年女性在家與 LumiqOla 對話", "孩子透過橙色平板探索故事"],
    "HomeRefresh.rhythms.connect.title": ["分享日常", "提醒", "連結"],
    "HomeRefresh.rhythms.connect.body": ["讓心情有個出口", "留意行程與日常小事。", "共享有意義的時光，讓彼此更親近。"],
    "HomeRefresh.rhythms.connect.alt": ["在家與 LumiqOla 分享日常", "成年伴侶在廚房使用 LumiqOla", "父母與孩子一起用木製積木搭建小鎮"],
    "HomeRefresh.rhythms.care.title": ["連結家人", "陪伴", "關懷"],
    "HomeRefresh.rhythms.care.body": ["讓彼此更靠近", "安靜的時刻，也能聊上幾句。", "用心設計的陪伴，獻給你所愛的人。"],
    "HomeRefresh.rhythms.care.alt": ["在家一起分享生活片刻", "長者在家由 LumiqOla 陪伴", "媽媽與抱著玩具熊的孩子一起閱讀繪本"],
    "HomeRefresh.productsHeading": ["找到屬於你的 LUMIQ", "把貼心創新帶回家", "把用心的創新帶回家"],
    "HomeRefresh.collectionBody": ["讀故事、聊日常、分享家人的生活。從你喜歡的開始。", "五款用心設計的產品，找到適合你日常生活的那一款。"],
    "HomeRefresh.products.tablet.type": ["互動閱讀平板", "給孩子與家長共讀", "獻給好奇的心"],
    "HomeRefresh.products.tablet.body": ["走進故事，讓孩子成為主角。", "一起讀互動故事，讓孩子選擇故事接下來怎麼走。", "讓故事、探索與創作，在手中展開。"],
    "HomeRefresh.products.ola.type": ["居家陪伴夥伴", "陪伴成人與長輩", "獻給專屬的陪伴"],
    "HomeRefresh.products.ola.body": ["分享今天的小事，享受有伴的日常。", "有熟悉的角色陪你說話，也提醒日常小事。", "生動的個人夥伴，陪你度過每一天。"],
    "HomeRefresh.products.ola-go.type": ["隨身陪伴裝置", "成人的隨身夥伴", "陪你走得更遠"],
    "HomeRefresh.products.ola-go.body": ["出門，也帶上熟悉的陪伴。", "面向成人與長輩的可攜式陪伴概念。", "隨 OLA 提供的口袋夥伴。"],
    "HomeRefresh.products.nest.type": ["家庭共享螢幕", "讓家人的日常有序"],
    "HomeRefresh.products.nest.body": ["全家人的行程與回憶，一起看見。", "在同一處，看見全家人的一天。"],
    "HomeRefresh.products.print.type": ["個人化精裝故事書", "讓故事值得珍藏"],
    "HomeRefresh.products.print.body": ["把孩子的冒險，變成珍藏的一本書。", "把專屬冒險，變成一本實體精裝書。"],
    "HomeRefresh.roomHeading.line1": ["世界再大，", "一家相連，"],
    "HomeRefresh.roomHeading.line2": ["也有懂你的", "每一刻"],
    "HomeRefresh.roomHeading.line3": ["陪伴。", "都有新體驗。"],
    "HomeRefresh.roomLabels.tablet.title": ["探索", "故事"],
    "HomeRefresh.roomLabels.tablet.subtitle": ["陪孩子走進故事", "躍然眼前", "在此鮮活"],
    "HomeRefresh.roomLabels.ola.title": ["傾聽", "陪伴"],
    "HomeRefresh.roomLabels.ola.subtitle": ["聊聊你的一天", "與你一起成長", "一起成長"],
    "HomeRefresh.roomLabels.nest.title": ["分享", "家庭生活", "每一餐"],
    "HomeRefresh.roomLabels.nest.subtitle": ["家庭生活，在此相聚", "在此相聚", "連結彼此"],
    "HomeRefresh.roomLabels.print.title": ["你的冒險", "成為書中的"],
    "HomeRefresh.roomLabels.print.subtitle": ["化為值得珍藏的書", "主角"],
    "HomeRefresh.roomLabels.ola-go.title": ["隨行", "你的角色", "隨身"],
    "HomeRefresh.roomLabels.ola-go.subtitle": ["把熟悉的陪伴帶出門", "走到哪，陪到哪", "夥伴"],
    "HomeRefresh.safetyKicker": ["用心設計", "把關懷放進設計"],
    "HomeRefresh.safetyAccent": ["用心設計", "用心設計。"],
    "HomeRefresh.trust.children.title": ["用心呵護，\n每段童年", "用心呵護，每段童年", "用心呵護，\n每段童年。"],
    "HomeRefresh.trust.children.body": ["陪伴每個年齡，用心設計體驗。", "陪伴每個年齡，\n用心設計體驗。"],
    "HomeRefresh.trust.privacy.title": ["你的隱私，\n始終優先", "你的隱私，始終優先", "你的隱私，\n始終優先。"],
    "HomeRefresh.trust.privacy.body": ["尊重你的資料，也尊重你的選擇。", "尊重你的資料，\n也尊重你的選擇。"],
    "HomeRefresh.trust.parents.title": ["家長參與，\n安心相伴", "家長參與，安心相伴", "家長參與，\n安心相伴。"],
    "HomeRefresh.trust.parents.body": ["輕鬆選擇內容，掌握使用時間。", "輕鬆選擇內容，\n掌握使用時間。"],
    "HomeRefresh.trust.responsible.title": ["為相處，\n留點時間。", "為相處，留點時間。", "以人為本，\n讓 AI 陪伴。"],
    "HomeRefresh.trust.responsible.body": ["一起讀故事，分享生活，讓彼此更親近。", "讓想像更豐富，\n讓彼此更親近。"],
    "HomeFilms.heading": ["理解・探索・陪伴", "夢想。探索。連結。", "探索。互動。"],
    "Products.p3Sub": ["讓陪伴，有了真實的模樣", "陪伴成人與長輩", "全息陪伴裝置"],
    "BrandFriendsCard.lineupTitle": ["探索產品系列", "六款產品，一個相連的世界。"],
  },
  "en": {
    "HomeRefresh.experienceBody": ["", "Select a product in the room to see how it fits into your day.", "From everyday moments to special memories, LUMIQ weaves together learning, play and togetherness."],
    "HomeRefresh.hero1": ["The little things,", "Intelligence"],
    "HomeRefresh.hero2": ["remembered.", "that brings"],
    "HomeRefresh.hero3": ["Every step, together.", "us closer."],
    "HomeRefresh.heroBody": ["Stories to share. Friends to grow with.\nDiscover a world of companionship with LUMIQ.", "Stories to share. Friends to grow with. Discover a world of companionship with LUMIQ.", "Read together after school, remember an appointment, or plan a family dinner.", "Thoughtful companions for learning, imagination and everyday family life."],
    "HomeRefresh.discover": ["Explore LUMIQ", "Discover LUMIQ"],
    "HomeRefresh.olaKicker": ["DISCOVER LUMIQ", "Meet your companion"],
    "HomeRefresh.brandTitle": ["For your own moments.", "One family."],
    "HomeRefresh.brandAccent": ["For the ones you share.", "Different rhythms."],
    "HomeRefresh.brandBody": ["Interactive story tablets, companions to talk to, and smart displays for family life. Find your LUMIQ.", "LumiqOla is a companion for adults and older adults, centered on daily conversation and reminders.", "Every family moves to its own beat. OLA grows with you — through learning, connection and the little moments in between."],
    "HomeRefresh.meetOla": ["Explore the collection", "Meet LumiqOla", "Meet OLA"],
    "HomeRefresh.rhythms.learn.title": ["Stories to explore", "Talk", "Learn"],
    "HomeRefresh.rhythms.learn.body": ["Read, imagine, and discover together.", "Share a thought from your day.", "Curiosity-led discovery that sparks confidence."],
    "HomeRefresh.rhythms.learn.alt": ["A family reading together on a tablet", "An adult woman talking with LumiqOla at home", "A child discovering stories on an orange tablet"],
    "HomeRefresh.rhythms.connect.title": ["Someone to talk to", "Remember", "Connect"],
    "HomeRefresh.rhythms.connect.body": ["Share whatever’s on your mind.", "Keep everyday plans and reminders close.", "Meaningful time together. Little moments that bring us closer."],
    "HomeRefresh.rhythms.connect.alt": ["Spending time with LumiqOla at home", "An adult couple with LumiqOla in their kitchen", "Parents and child building a wooden-block town together"],
    "HomeRefresh.rhythms.care.title": ["Family, connected", "Unwind", "Care"],
    "HomeRefresh.rhythms.care.body": ["Keep plans and favorite moments together.", "A familiar voice for quiet moments at home.", "Thoughtful companionship for the people you love."],
    "HomeRefresh.rhythms.care.alt": ["A family sharing their day at home", "An older adult with LumiqOla at home", "A mother and child sharing a picture book with a teddy bear"],
    "HomeRefresh.productsHeading": ["Find your LUMIQ", "Bringing Thoughtful Innovation Home"],
    "HomeRefresh.collectionBody": ["Read a story, have a conversation, or share family life. Start with what you love.", "Five considered objects. Find the one that belongs in your everyday."],
    "HomeRefresh.products.tablet.type": ["Interactive reading tablet", "For children and parents", "For curious minds"],
    "HomeRefresh.products.tablet.body": ["Step into a story and let your child take the lead.", "Read interactive stories together and let children shape what happens next.", "A world of stories, discovery and creative play."],
    "HomeRefresh.products.ola.type": ["Home companion", "For adults and older adults", "For a personal connection"],
    "HomeRefresh.products.ola.body": ["Share the little things that happen each day.", "A familiar character for conversation and gentle everyday reminders.", "An expressive companion for your everyday."],
    "HomeRefresh.products.ola-go.type": ["Portable companion", "For adults on the move", "For wherever you go"],
    "HomeRefresh.products.ola-go.body": ["Take familiar company with you when you go out.", "A portable companion for adults and older adults.", "Your pocket companion, included with OLA."],
    "HomeRefresh.products.nest.type": ["Shared family display", "For shared routines"],
    "HomeRefresh.products.nest.body": ["See family plans and favorite memories together.", "One calm place for the family’s day."],
    "HomeRefresh.products.print.type": ["Personalized hardcover storybook", "For stories worth keeping"],
    "HomeRefresh.products.print.body": ["Turn your child’s adventure into a book to keep.", "Their own adventure, in a real hardcover."],
    "HomeRefresh.roomHeading.line1": ["A world to discover.", "One connected"],
    "HomeRefresh.roomHeading.line2": ["A companion who", "family of"],
    "HomeRefresh.roomHeading.line3": ["understands you.", "experiences."],
    "HomeRefresh.roomLabels.tablet.title": ["Explore", "STORIES", "Stories"],
    "HomeRefresh.roomLabels.tablet.subtitle": ["Step into a story together.", "come to life"],
    "HomeRefresh.roomLabels.ola.title": ["Connect", "COMPANIONSHIP", "Companionship"],
    "HomeRefresh.roomLabels.ola.subtitle": ["A little conversation. A closer connection.", "grows with you", "that grows"],
    "HomeRefresh.roomLabels.nest.title": ["Share", "FAMILY LIFE", "Mealtimes"],
    "HomeRefresh.roomLabels.nest.subtitle": ["Where family life comes together.", "comes together", "that connect"],
    "HomeRefresh.roomLabels.print.title": ["Your adventure", "YOUR ADVENTURE", "Book be"],
    "HomeRefresh.roomLabels.print.subtitle": ["A story to hold on to.", "becomes a book to keep", "the hero"],
    "HomeRefresh.roomLabels.ola-go.title": ["Go together", "YOUR CHARACTER", "Portable"],
    "HomeRefresh.roomLabels.ola-go.subtitle": ["Your companion, along for the day.", "goes wherever you go", "companion"],
    "HomeRefresh.safetyKicker": ["CARE BY DESIGN", "Care, by design"],
    "HomeRefresh.safetyTitle": ["What matters to you", "Built for what"],
    "HomeRefresh.safetyAccent": ["matters to us.", "matters most."],
    "HomeRefresh.trust.children.title": ["Room to wonder.", "Care for\nchildhood."],
    "HomeRefresh.trust.children.body": ["Age-appropriate stories that give curiosity room to grow.", "Thoughtful care\nfor every age."],
    "HomeRefresh.trust.privacy.title": ["Your privacy.\nYour say.", "Your privacy. Your say.", "Privacy\ncomes first."],
    "HomeRefresh.trust.privacy.body": ["Clear information about your data, with choices you can understand.", "Your data.\nYour choices."],
    "HomeRefresh.trust.parents.title": ["You set the\nboundaries.", "You set the boundaries.", "Parents\nstay close."],
    "HomeRefresh.trust.parents.body": ["Manage content, screen time, and purchases in one place.", "Choose content\nand screen time."],
    "HomeRefresh.trust.responsible.title": ["More to share\ntogether.", "More to share together.", "AI for\npeople."],
    "HomeRefresh.trust.responsible.body": ["Stories to read, things to talk about, and moments to make your own.", "More imagination.\nMore connection."],
    "HomeFilms.heading": ["Understand. Explore. Connect.", "Dream. Discover. Connect", "Explore. Interact"],
    "HomeFilms.open": ["Watch the film", "Open film"],
    "Products.p3Sub": ["Companionship you can see", "For adults and older adults", "Holographic Companion"],
    "BrandFriendsCard.lineupTitle": ["Explore the collection", "Six products. One connected world."],
  },
  "ja": {
    "HomeRefresh.experienceBody": ["", "部屋の製品を選んで、暮らしの中での使い方を見てみましょう。", "日々の何気ない瞬間から特別な思い出まで、LUMIQ は学び、遊び、ともに過ごす時間をつないでいきます。"],
    "HomeRefresh.hero1": ["何気ない毎日も、", "暮らしに知性を。"],
    "HomeRefresh.hero2": ["大切に。", "家族の時間を、"],
    "HomeRefresh.hero3": ["これからも、あなたと一緒に。", "もっと近くに。"],
    "HomeRefresh.heroBody": ["一緒に楽しむ物語。毎日をともにする仲間。\nLUMIQと、心が通うひとときを。", "一緒に楽しむ物語。毎日をともにする仲間。LUMIQと、心が通うひとときを。", "放課後に一緒に物語を読み、次の予定を思い出し、家族の夕食を決める。", "学び、想像、日々の寄り添い。家族の毎日のために、心を込めたテクノロジーを。"],
    "HomeRefresh.discover": ["LUMIQを詳しく見る", "LUMIQ を見る"],
    "HomeRefresh.olaKicker": ["暮らしに広がる、LUMIQ", "あなただけのパートナー"],
    "HomeRefresh.brandTitle": ["ひとりの時間にも。", "ひとつの家族。"],
    "HomeRefresh.brandAccent": ["家族との時間にも。", "それぞれのリズム。"],
    "HomeRefresh.brandBody": ["親子で楽しむ読書タブレット、気軽に話せるパートナー、家族の予定をまとめるスマートディスプレイ。あなたの毎日に合うLUMIQを。", "LumiqOla は、大人とシニアの日々の会話やリマインダーを中心に、一人ひとりのペースに寄り添うコンパニオンです。", "家族には、それぞれのペースがあります。学び、つながり、日々の小さな時間を、OLA と一緒に。"],
    "HomeRefresh.meetOla": ["製品ラインナップを見る", "LumiqOla に出会う", "OLA に出会う"],
    "HomeRefresh.rhythms.learn.title": ["物語を楽しむ", "会話", "学ぶ"],
    "HomeRefresh.rhythms.learn.body": ["親子で読んで、発見する。", "今日の出来事を、気軽に話せるように。", "好奇心から始まる発見が、自信につながる。"],
    "HomeRefresh.rhythms.learn.alt": ["親子で読書タブレットを楽しむ様子", "自宅で LumiqOla と話す成人女性", "オレンジ色のタブレットで物語を楽しむ子ども"],
    "HomeRefresh.rhythms.connect.title": ["気軽に話す", "リマインダー", "つながる"],
    "HomeRefresh.rhythms.connect.body": ["今日のことを、思いのままに。", "予定や日々の用事を思い出すきっかけに。", "一緒に過ごす小さな時間が、家族を近づける。"],
    "HomeRefresh.rhythms.connect.alt": ["家でLumiqOlaに話しかける様子", "キッチンで LumiqOla と過ごす成人カップル", "木の積み木で小さな街を一緒につくる親子"],
    "HomeRefresh.rhythms.care.title": ["家族でつながる", "寄り添い", "寄り添う"],
    "HomeRefresh.rhythms.care.body": ["予定も思い出も、みんなで共有。", "家での静かな時間に、なじみの声を。", "大切な人のために、心を込めたパートナー。"],
    "HomeRefresh.rhythms.care.alt": ["家族で日々の出来事を共有する様子", "自宅で LumiqOla と過ごすシニア", "くまのぬいぐるみを抱いた子どもと母親が絵本を読む"],
    "HomeRefresh.productsHeading": ["あなたに合うLUMIQを見つける", "思いやりのある革新を、暮らしの中へ", "思いやりのあるイノベーションを、家へ"],
    "HomeRefresh.collectionBody": ["物語を読んだり、気軽に話したり、家族の毎日を共有したり。好きなことから始めよう。", "暮らしを考えた5つの製品。あなたの毎日に合うひとつを見つけてください。"],
    "HomeRefresh.products.tablet.type": ["親子で楽しむ読書タブレット", "子どもと保護者の読書に", "好奇心のために"],
    "HomeRefresh.products.tablet.body": ["物語の世界に入り、子どもが主人公に。", "一緒に物語を読み、子ども自身が次の展開を選べます。", "物語、発見、創造的な遊びの世界へ。"],
    "HomeRefresh.products.ola.type": ["おうちのパートナー", "大人とシニアのために", "あなたとのつながり"],
    "HomeRefresh.products.ola.body": ["今日あった小さなことを、気軽に話せます。", "親しみのあるキャラクターと会話し、日々の予定を思い出すためのパートナー。", "表情豊かなパートナーを、毎日のそばに。"],
    "HomeRefresh.products.ola-go.type": ["持ち歩けるパートナー", "大人の携帯型パートナー", "どこへ行くときも"],
    "HomeRefresh.products.ola-go.body": ["お出かけ先でも、いつもの仲間と一緒に。", "大人とシニア向けの携帯型コンパニオン。", "OLA に付属する、ポケットサイズの仲間。"],
    "HomeRefresh.products.nest.type": ["家族の共有ディスプレイ", "家族の予定をひとつに"],
    "HomeRefresh.products.nest.body": ["家族の予定も思い出も、一緒に見られます。", "家族の一日を、落ち着いたひとつの場所で。"],
    "HomeRefresh.products.print.type": ["オーダーメイドの上製本", "残しておきたい物語"],
    "HomeRefresh.products.print.body": ["子どもの冒険を、大切にしたい一冊に。", "自分だけの冒険を、本物のハードカバーに。"],
    "HomeRefresh.roomHeading.line1": ["世界が広くても、", "ひとつにつながる、"],
    "HomeRefresh.roomHeading.line2": ["あなたをわかってくれる", "家族の"],
    "HomeRefresh.roomHeading.line3": ["仲間がいる。", "新しい毎日。"],
    "HomeRefresh.roomLabels.tablet.title": ["物語の世界へ", "物語が"],
    "HomeRefresh.roomLabels.tablet.subtitle": ["親子で読んで、一緒に発見。", "動き出す"],
    "HomeRefresh.roomLabels.ola.title": ["気軽におしゃべり", "寄り添う仲間が", "つながりが"],
    "HomeRefresh.roomLabels.ola.subtitle": ["今日あったこと、聞かせて。", "あなたとともに成長", "育っていく"],
    "HomeRefresh.roomLabels.nest.title": ["家族で共有", "家族の暮らしが", "食卓で"],
    "HomeRefresh.roomLabels.nest.subtitle": ["家族の毎日が、ここでつながる。", "ひとつにつながる", "つながる"],
    "HomeRefresh.roomLabels.print.title": ["あなたの冒険", "あなたの冒険が", "本の主人公に"],
    "HomeRefresh.roomLabels.print.subtitle": ["大切な物語を、一冊の本に。", "手元に残る一冊に", "なろう"],
    "HomeRefresh.roomLabels.ola-go.title": ["お出かけも一緒", "あなたのキャラクターが", "持ち歩ける"],
    "HomeRefresh.roomLabels.ola-go.subtitle": ["いつもの仲間を、あなたのそばに。", "どこへでも一緒に", "パートナー"],
    "HomeRefresh.safetyKicker": ["大切にしていること", "思いやりを、設計に", "思いやりを、設計から"],
    "HomeRefresh.safetyTitle": ["あなたの大切を、", "本当に大切なものの"],
    "HomeRefresh.safetyAccent": ["私たちも大切に。", "ためにつくる。"],
    "HomeRefresh.trust.children.title": ["好奇心を、\nのびのびと。", "好奇心を、のびのびと。", "子どもに、\n思いやり。"],
    "HomeRefresh.trust.children.body": ["年齢に合った物語で、子どもの「知りたい」を育みます。", "年齢に合わせた、\nやさしい体験を。"],
    "HomeRefresh.trust.privacy.title": ["プライバシーに、\nあなたの意思を。", "プライバシーに、あなたの意思を。", "個人情報を\n大切に。"],
    "HomeRefresh.trust.privacy.body": ["データの使い方をわかりやすく伝え、共有する情報を選べるように。", "あなたの情報も、\n選択も大切に。"],
    "HomeRefresh.trust.parents.title": ["見守るための、\n保護者設定。", "見守るための、保護者設定。", "保護者も\n一緒に。"],
    "HomeRefresh.trust.parents.body": ["コンテンツ、利用時間、購入を、保護者がまとめて管理できます。", "内容と利用時間を\nわかりやすく。"],
    "HomeRefresh.trust.responsible.title": ["一緒に過ごす、\nきっかけを。", "一緒に過ごす、きっかけを。", "人のための\nAI。"],
    "HomeRefresh.trust.responsible.body": ["物語を読んだり、今日のことを話したり。ふれあう時間が、自然に広がります。", "想像力を育み、\nつながりを支える。"],
    "HomeFilms.heading": ["わかり合う。見つける。寄り添う。", "夢見る。発見する。つながる。", "探求する。ふれあう。"],
    "HomeFilms.open": ["動画を見る", "動画を開く"],
    "Products.p3Sub": ["目の前にいる、あなたのパートナー", "大人とシニアのために", "ホログラフィック・コンパニオン"],
    "BrandFriendsCard.lineupTitle": ["製品ラインナップ", "6つの製品、ひとつにつながる世界。"],
    "BrandFriends.characters.kabi.name": ["キビ（Kibi）", "カビ Kabi"],
  },
};

const formerSharedAction: Record<Locale, string[]> = {
  "en": [
    "Explore more",
    "Explore product"
  ],
  "zh-hant": [
    "探索更多",
    "探索產品"
  ],
  "ja": [
    "もっと見る",
    "製品を見る"
  ]
};

export function discoveryDefault(path: string): string | undefined {
  const [scope, locale, ...keys] = path.split('.');
  return scope === 'messages' ? updates[locale as Locale]?.[keys.join('.')]?.[0] : undefined;
}

export function withDiscoveryCopy(messages: MessageTree, locale: Locale): MessageTree {
  const result = {...messages};
  const sharedAction = (messages.HomeRefresh as MessageTree | undefined)?.explore;
  if (typeof sharedAction === 'string' && !formerSharedAction[locale].includes(sharedAction)) {
    const group = messages.BrandDiscovery as MessageTree;
    const actions = group.actions as MessageTree;
    result.BrandDiscovery = {...group, actions: {...actions, ...Object.fromEntries(
      Object.keys(actions).filter(key => key !== 'friends').map(key => [key, sharedAction])
    )}};
  }
  const branches = new Set<string>();
  for (const [path, [next, ...previous]] of Object.entries(updates[locale])) {
    const keys = path.split('.');
    const leaf = keys.pop()!;
    let parent = result;
    let prefix = '';
    for (const key of keys) {
      const branch = parent[key];
      if (!branch || typeof branch !== 'object') { parent = {}; break; }
      prefix += '.' + key;
      if (!branches.has(prefix)) {
        parent[key] = {...branch};
        branches.add(prefix);
      }
      parent = parent[key] as MessageTree;
    }
    const current = parent[leaf];
    if (typeof current === 'string' && previous.includes(current)) parent[leaf] = next;
  }
  return result;
}
