window.STORY_CH1 = {
  ui: {
    en: {
      skip: "Skip",
      tapToPlay: "Click anywhere to start",
      interludeText: "Kingdom of Aurelia, Year 502 — The Aptitude Ceremony",
      sphereHint: "Click the glowing motes to gather your magic",
      nameTitle: "What is your name?",
      nameSubtitle: "Enter your name to save your journey.",
      namePlaceholder: "Enter your name...",
      nameError: "Please enter a name first.",
      confirm: "Confirm",
      chEndTitle: "Chapter 1 Complete",
      chEndSub: "Your progress has been saved.",
      backToTitle: "Return to Title",
      me: "Me",
      speakers: {
        vael: "???",
        dad: "Dad",
        mom: "Mom"
      }
    },
    zh: {
      skip: "略過劇情",
      tapToPlay: "點擊畫面開始播放",
      interludeText: "奧蕾莉亞王國建國 502 年 — 學童魔力測驗禮",
      sphereHint: "點擊周圍漂浮的光點，凝聚心裡的魔力",
      nameTitle: "請問你的名字是？",
      nameSubtitle: "輸入名字後將自動建立存檔。",
      namePlaceholder: "請輸入名字……",
      nameError: "請先輸入名字喔！",
      confirm: "確認",
      chEndTitle: "第一章 完",
      chEndSub: "遊戲進度已自動儲存。",
      backToTitle: "返回主畫面",
      me: "我",
      speakers: {
        vael: "???",
        dad: "爸爸",
        mom: "媽媽"
      }
    }
  },

  nodes: [
    // --- 開場 ---
    {
      id: "start",
      type: "line",
      bg: "assets/images/ch1/bg-school.jpg",
      speaker: null,
      portrait: null,
      en: "Holding Mom and Dad's hands, little you arrives at the grand hall. Your brand-new robe is a bit too big, making you stumble a little as you walk. Looking up at the soaring ceilings and huge windows, you see plenty of other kids around your age.",
      zh: "小小的你牽著爸爸媽媽的手，一起來到了這裡。新袍子穿起來有點大件，走起來有些踉蹌。你盯著高高的天花板，大大的窗戶，這裡有許多你年紀看起來差不多的孩子。"
    },
    {
      type: "line",
      speaker: "vael",
      portrait: "assets/images/ch1/Vael.png",
      en: "All students here for the aptitude test, please gather this way.",
      zh: "要參加測驗的學童與家長，請往這邊集合準備。"
    },
    {
      type: "line",
      speaker: null,
      portrait: null,
      en: "Stepping through the massive doors into the main hall, you're surrounded by shimmering lights and a buzz of voices like a swarm of little bees. Your eyes are immediately drawn to a gigantic, glowing orb that looks just like a globe.",
      zh: "一起越過大大的門，到了會場內，有許多閃閃發光的東西，大家的聲音像小蜜蜂一樣在耳邊嗡嗡響。你的目光被一個巨大的、像地球儀般的東西吸引了，它一閃一閃的。"
    },
    {
      type: "line",
      speaker: "vael",
      portrait: "assets/images/ch1/Vael.png",
      en: "Please feel free to take a seat and rest for a moment. We're doing a final check on the instruments—the test will begin shortly.",
      zh: "請各位學童先自由入座、稍作休息。我們正為儀器做最後確認，測驗馬上就要開始。"
    },
    {
      type: "line",
      speaker: "dad",
      portrait: "assets/images/ch1/dad-smile.png",
      en: "(Looking around with a nostalgic smile) Whoa, this place hasn't changed a bit! Even the walls look exactly the same as I remember.",
      zh: "（環顧四周，懷念地笑了笑）哇，這裡還真是一點都沒變啊！連牆壁都跟以前一模一樣。"
    },
    {
      type: "line",
      speaker: "mom",
      portrait: "assets/images/ch1/mom-smile.png",
      en: "(Bending down to straighten your crooked collar) Slow down, sweetie! Your sleeves are dragging on the floor.",
      zh: "（低頭幫你拉好歪掉的衣領）慢點走喔！袖子都快拖到地上了。"
    },
    {
      type: "line",
      speaker: "dad",
      portrait: "assets/images/ch1/dad-smile.png",
      en: "(Crouching down with a warm grin) So, kiddo—first time here. Feeling nervous at all?",
      zh: "（蹲下身笑著看你）怎麼樣，小傢伙，第一次來這裡會不會緊張呀？"
    },

    // --- 互動節點 1：單選（緊張與否） ---
    {
      type: "choice",
      interactive: true,
      options: [
        {
          en: "Not nervous at all—full of confidence.",
          zh: "不會緊張，充滿自信。",
          reply: [
            {
              speaker: "player",
              portrait: null,
              en: "Not at all! I'm gonna do great!",
              zh: "完全不會！我會好好表現的！"
            },
            {
              speaker: "dad",
              portrait: "assets/images/ch1/dad-laugh.png",
              en: "(Laughs heartily and pats your head) Haha, that's the spirit! Our little star is the bravest.",
              zh: "（爽朗大笑，拍拍你的頭）哈哈，這才像話！我們家寶貝最勇敢了。"
            }
          ]
        },
        {
          en: "Ignore Dad and look around curiously.",
          zh: "不理會爸爸，好奇的東張西望。",
          reply: [
            {
              speaker: "player",
              portrait: null,
              en: "Whoa... that giant ball is glowing!",
              zh: "哇……剛剛那個大球球在發光耶！"
            },
            {
              speaker: "dad",
              portrait: "assets/images/ch1/dad-smile.png",
              en: "Heh, it'll be your turn to go up and try it soon!",
              zh: "嘿嘿，等一下就輪到你上去試試看囉！"
            }
          ]
        },
        {
          en: "Tug nervously on Mom's sleeve.",
          zh: "緊張的拉住媽媽的衣角。",
          reply: [
            {
              speaker: "player",
              portrait: null,
              en: "Um... Mom, I'm a little scared. (There are so many people here...)",
              zh: "嗯……媽媽，我有點害怕。（這裡的人也太多了吧……）"
            },
            {
              speaker: "mom",
              portrait: "assets/images/ch1/mom-smile.png",
              en: "(Gently squeezes your little hand) Don't be afraid. Mom and Dad will be right here watching over you, okay?\n(Her gentle voice puts you right at ease.)",
              zh: "（輕輕握住你的小手）別怕，爸爸跟媽媽都會在這邊看著你喔！\n(媽媽溫柔的語氣讓你安心了不少。)"
            }
          ]
        }
      ]
    },

    // --- 媽媽說明測驗 ---
    {
      type: "line",
      speaker: "mom",
      portrait: "assets/images/ch1/mom-talk.png",
      en: "(Following your gaze toward the center of the hall, speaking softly) See that? If the orb glows a warm color, it means Element magic; a cool color means Barrier magic. That's how Mom and Dad found out our powers, too. If anything confuses you, just ask Mom, sweetheart.",
      zh: "（順著你的視線望向大廳中央，語氣輕柔）看見了嗎？球球如果亮起暖暖的顏色，代表是元素力量；冷冷的顏色，就是結界力量。爸爸媽媽以前也都是用這個測出自己能力的喔。所以要是有哪裡搞不懂，儘管問媽媽吧，我的寶貝。"
    },

    // --- 互動節點 2：可重複詢問多選（A~D 變淡，選 E 結束） ---
    {
      type: "qa_choice",
      interactive: true,
      options: [
        {
          id: "qa_a",
          en: "That orb is huge... why do we need it?",
          zh: "好大的球……為什麼要用那個？",
          reply: [
            {
              speaker: "mom",
              portrait: "assets/images/ch1/mom-talk.png",
              en: "Because we can't normally see the magic inside us. That orb is like a big mirror that reflects it out. Once you enter the academy and learn how to use that power, it'll protect you for the rest of your life.",
              zh: "因為平時我們看不到自己身體裡的魔力呀，那顆球就像一面大鏡子，能幫你把它照出來。等進了學院、學會怎麼使用這股力量之後，它就會一輩子好好保護你喔。"
            }
          ]
        },
        {
          id: "qa_b",
          en: "What are Element and Barrier?",
          zh: "元素跟結界是什麼？",
          reply: [
            {
              speaker: "dad",
              portrait: "assets/images/ch1/dad-talk.png",
              en: "They're two totally different powers! Your old man here uses Element—I can turn wind and fire into energy and launch it out. As for your amazing Mom, she uses Barrier energy, drawing all kinds of shields to keep our little treasure safe.",
              zh: "這是兩種完全不同的力量喔！爸爸我呢，用的就是元素，可以把風啊、火啊這些力量轉換成能量放出去；至於偉大的媽媽，用的是結界能量，她能畫出各種結界，保護我們的小寶貝。"
            }
          ]
        },
        {
          id: "qa_c",
          en: "How do I make the orb glow?",
          zh: "我要怎麼讓球亮起來？",
          reply: [
            {
              speaker: "mom",
              portrait: "assets/images/ch1/mom-talk.png",
              en: "It's super easy! Just walk up, touch it gently, and push the strength from inside your heart outward. The brighter it shines, the stronger your power is!",
              zh: "很簡單的，只要走過去輕輕碰它一下，像把心裡的力氣推出去就好。球越亮，就代表力量越強喔！"
            }
          ]
        },
        {
          id: "qa_d",
          en: "Why do I have to take the test?",
          zh: "為什麼要來測驗？",
          reply: [
            {
              speaker: "mom",
              portrait: "assets/images/ch1/mom-talk.png",
              en: "Because our little sweetheart is all grown up! Once the test is over, Mom and Dad will help you pick the very best academy for you.",
              zh: "因為我們的小寶貝長大啦！測完之後，爸爸媽媽就會陪你一起挑一所最適合你的學院喔。"
            }
          ]
        },
        {
          id: "qa_e",
          isExit: true,
          en: "I think I get it now! Thanks, Mom!",
          zh: "我想我現在懂了！謝謝媽媽！"
        }
      ]
    },

    // --- 互動節點 3：報到與命名存檔 ---
    {
      type: "line",
      speaker: null,
      portrait: null,
      en: "Soon after, it's your turn. Taking a deep breath, you let go of Mom and Dad's hands and shuffle up to the front in your oversized robe.",
      zh: "很快地，輪到你測試了。你深吸了一口氣，鬆開爸爸媽媽的手，拖著略大的袍子走向台前。"
    },
    {
      type: "line",
      speaker: "vael",
      portrait: "assets/images/ch1/Vael.png",
      en: "Hello there. You're... from the Rowan family, right?",
      zh: "你好，你是……羅溫氏？"
    },
    {
      type: "line",
      speaker: null,
      portrait: null,
      en: "You give a slightly bewildered nod.",
      zh: "你懵懂地點了點頭。"
    },
    {
      type: "line",
      speaker: "vael",
      portrait: "assets/images/ch1/Vael.png",
      en: "And what's your name?",
      zh: "請問怎麼稱呼呢？"
    },
    {
      type: "line",
      speaker: "player",
      portrait: null,
      en: "M-My name is...",
      zh: "我……我的名字是……"
    },
    {
      type: "name_input",
      interactive: true
    },
    {
      type: "line",
      speaker: "vael",
      portrait: "assets/images/ch1/Vael.png",
      en: "Nice to meet you, {player}. Whenever you're ready, you may begin.",
      zh: "很高興認識你，{player}。準備好可以直接開始。"
    },

    // --- 互動節點 4：觸碰能量球 ---
    {
      type: "line",
      bg: "assets/images/ch1/bg-sphere.jpg",
      speaker: null,
      portrait: null,
      en: "You walk up to the enormous orb. Up close, it's even taller than you imagined, its surface swirling with a faint, misty glow.",
      zh: "你走到那顆巨大的球體前。近看時，它比想像中還要高大，表面像籠罩著一層淡淡的雲霧。"
    },
    {
      type: "sphere_click",
      interactive: true,
      nextBg: "assets/images/ch1/bg-sphere2.jpg"
    },
    {
      type: "line",
      speaker: null,
      portrait: null,
      en: "One second... two seconds...",
      zh: "一秒、兩秒……"
    },
    {
      type: "line",
      speaker: null,
      portrait: null,
      en: "......",
      zh: "……"
    },
    {
      type: "line",
      speaker: null,
      portrait: null,
      en: "It doesn't burst with dazzling light like it did for the other kids. Beneath your tiny palm, it only flickers—barely, faintly—",
      zh: "沒有像其他孩子一樣綻放出奪目的光芒。只是在掌心下方，極其微弱地閃爍了一下——"
    },
    {
      type: "line",
      speaker: null,
      portrait: null,
      en: "You pull your hand back and stare down at your small palm, suddenly feeling a little empty inside.",
      zh: "你收回手，低頭看著自己小小的掌心，突然覺得有點空空的。"
    },

    // --- 互動節點 5：領取結果與蛋糕選擇 ---
    {
      type: "line",
      bg: "assets/images/ch1/bg-school.jpg",
      speaker: "vael",
      portrait: "assets/images/ch1/Vael.png",
      en: "(Hands you an envelope) Here are your results. You can head back to your parents now.",
      zh: "（拿了一個信封給你）這是你的結果，可以回去找爸爸媽媽了喔。"
    },
    {
      type: "line",
      speaker: null,
      portrait: null,
      en: "Walking back to Mom and Dad, your steps feel a little slower than before.",
      zh: "走回爸爸媽媽身邊時，你的步伐比剛剛還要慢了一些。"
    },
    {
      type: "line",
      speaker: "mom",
      portrait: "assets/images/ch1/mom-smile.png",
      en: "(Immediately crouches down, wrapping you in a warm hug) Our {player} did so well! You walked right up there all by yourself!",
      zh: "（立刻蹲下身，溫柔地把你抱進懷裡）我們{player}真棒，一個人走上去一點都沒怯場呢！"
    },
    {
      type: "line",
      speaker: "dad",
      portrait: "assets/images/ch1/dad-smile.png",
      en: "Look how grown-up you are. Mom and Dad are so proud of you!",
      zh: "寶貝長大了，爸爸媽媽覺得好驕傲！"
    },
    {
      type: "line",
      speaker: "dad",
      portrait: "assets/images/ch1/dad-talk.png",
      en: "I'm gonna pick up a cake on our way home. What flavor do you want, {player}?",
      zh: "等等回家路上我去買個蛋糕，{player}想吃甚麼口味的？"
    },
    {
      type: "cake_choice",
      interactive: true,
      options: [
        { value: "vanilla", en: "Vanilla", zh: "香草" },
        { value: "chocolate", en: "Chocolate", zh: "巧克力" },
        { value: "strawberry", en: "Strawberry", zh: "草莓" },
        { value: "honey", en: "Honey", zh: "蜂蜜" },
        { value: "none", en: "I don't feel like cake", zh: "不想吃蛋糕" }
      ],
      replyCake: {
        speaker: "dad",
        portrait: "assets/images/ch1/dad-smile.png",
        en: "You got it! Dad's treat.",
        zh: "好～爸爸買給你。"
      },
      replyNone: {
        speaker: "dad",
        portrait: "assets/images/ch1/dad-smile.png",
        en: "Alright then! Dad will grab you a different little treat instead.",
        zh: "好～那爸爸買別的小點心給你。"
      }
    },
    {
      type: "line",
      speaker: null,
      portrait: null,
      en: "Mom and Dad take your hands, one on each side. As you step out of the towering academy gates, the warm afternoon sun washes over you.",
      zh: "爸爸和媽媽一左一右牽起你的手。走出高聳的學院大門，午後的陽光暖洋洋地灑在身上。"
    },
    {
      type: "end",
      interactive: true
    }
  ]
};
