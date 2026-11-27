import { useEffect, useState } from 'react';
import {
  Menu, X, Sun, Moon, ArrowUpRight, ChevronDown,
  Brain, Mic2, Users, Trophy, CalendarDays, Quote,
   Mail, ArrowRight
} from 'lucide-react';
import './index.css';
import { supabase } from './lib/supabase';

const features = [
  {
    icon: Mic2,
    number: '01',
    title: 'Public Speaking',
    ar: 'فن الخطابة',
    text: 'Build confidence, master your voice, and deliver ideas that leave a lasting impression.'
  },
  {
    icon: Brain,
    number: '02',
    title: 'Critical Thinking',
    ar: 'التفكير النقدي',
    text: 'Challenge assumptions, analyze arguments, and discover new perspectives.'
  },
  {
    icon: Users,
    number: '03',
    title: 'Leadership',
    ar: 'القيادة',
    text: 'Develop teamwork, decision-making, and the confidence to lead with purpose.'
  }
];

const events = [
  { date: '01', month: 'NOV', type: 'WORKSHOP', title: 'The Art of Persuasion', text: 'Learn how to turn your ideas into compelling arguments.' },
  { date: '08', month: 'NOV', type: 'DEBATE SESSION', title: 'Two Sides. One Stage.', text: 'Explore different perspectives in an engaging debate.' },
  { date: '15', month: 'NOV', type: 'COMMUNITY', title: 'Meet the Debaters', text: 'Connect with curious minds and discover your potential.' }
];

const AR = {'Home': 'الرئيسية', 'About Us': 'من نحن', 'What We Do': 'ماذا نقدم', 'Events': 'الفعاليات', 'Our Community': 'مجتمعنا', 'Join the Club': 'انضم إلى النادي', 'THINK BOLDLY. SPEAK CONFIDENTLY. LEAD FEARLESSLY.': 'فكّر بجرأة، تحدّث بثقة، وقُد بشجاعة.', 'BEYOND WORDS. BEYOND LIMITS.': 'ما وراء الكلمات، بلا حدود.', 'Ideas have power.': 'الأفكار تمتلك القوة.', 'Make yours': 'اجعل فكرتك', 'matter.': 'مؤثرة.', 'A community of curious minds, bold voices, and future leaders.': 'مجتمع يجمع العقول الفضولية والأصوات الجريئة وقادة المستقبل.', 'Discover the power of debate and find your voice.': 'اكتشف قوة الحوار واكتشف صوتك.', 'Discover Your Voice': 'اكتشف صوتك', 'Explore Our World': 'اكتشف عالمنا', 'A community that thinks differently.': 'مجتمع يفكر بطريقة مختلفة.', 'One voice can start a movement.': 'صوت واحد قد يبدأ التغيير.', 'SCROLL TO EXPLORE': 'مرّر لاستكشاف الموقع', 'FIND YOUR VOICE': 'اكتشف صوتك', 'CHALLENGE IDEAS': 'ناقش الأفكار', 'LEAD WITH PURPOSE': 'قُد بهدف', 'GROW TOGETHER': 'نتطور معًا', 'WHO WE ARE': 'من نحن', 'More than a club.': 'أكثر من مجرد نادٍ.', 'A different way of thinking.': 'طريقة مختلفة في التفكير.', 'We believe the future belongs to those who can think critically, communicate clearly, and listen openly.': 'نؤمن أن المستقبل لمن يستطيع التفكير النقدي والتواصل بوضوح والاستماع بانفتاح.', 'BUC Debate Club brings students together to question ideas, explore perspectives, and turn conversations into opportunities for growth.': 'يجمع نادي المناظرات بجامعة BUC الطلاب لمناقشة الأفكار واستكشاف وجهات النظر وتحويل الحوار إلى فرص للتطور.', 'Discover our mission': 'اكتشف رسالتنا', "The goal isn't just to win an argument. It's to understand the world a little better.": 'الهدف ليس الفوز في النقاش فحسب، بل فهم العالم بصورة أفضل.', 'OUR PHILOSOPHY': 'فلسفتنا', 'THINK': 'فكّر', 'SPEAK': 'تحدّث', 'INSPIRE': 'ألهِم', 'WHAT WE BUILD': 'ما نطوّره', 'Skills that stay': 'مهارات تبقى', 'with you.': 'معك.', 'Every debate is a chance to grow. Every conversation opens a door.': 'كل مناظرة فرصة للنمو، وكل حوار يفتح بابًا جديدًا.', 'Public Speaking': 'التحدث أمام الجمهور', 'Build confidence, master your voice, and deliver ideas that leave a lasting impression.': 'عزّز ثقتك بنفسك، وتحكّم في صوتك، وقدّم أفكارًا تترك أثرًا.', 'Critical Thinking': 'التفكير النقدي', 'Challenge assumptions, analyze arguments, and discover new perspectives.': 'اختبر الافتراضات، وحلّل الحجج، واكتشف وجهات نظر جديدة.', 'Leadership': 'القيادة', 'Develop teamwork, decision-making, and the confidence to lead with purpose.': 'طوّر العمل الجماعي واتخاذ القرار والثقة اللازمة للقيادة بهدف.', 'OUR BELIEF': 'ما نؤمن به', "Don't just have": 'لا تكتفِ بامتلاك', 'an opinion.': 'رأي.', 'Own it.': 'ودافع عنه.', 'Question more. Listen better. Speak with purpose.': 'اسأل أكثر، واستمع بإنصات، وتحدث بهدف.', 'Take Your First Step': 'ابدأ خطوتك الأولى', "WHAT'S HAPPENING": 'ماذا يحدث', 'Ideas in action.': 'الأفكار تتحول إلى أفعال.', 'Moments that matter.': 'لحظات تصنع الفرق.', 'Explore all events': 'استكشف الفعاليات', 'The Art of Persuasion': 'فن الإقناع', 'Learn how to turn your ideas into compelling arguments.': 'تعلّم تحويل أفكارك إلى حجج مقنعة.', 'DEBATE SESSION': 'جلسة مناظرة', 'Two Sides. One Stage.': 'رأيان، ومنصة واحدة.', 'Explore different perspectives in an engaging debate.': 'اكتشف وجهات نظر مختلفة من خلال مناظرة تفاعلية.', 'Meet the Debaters': 'تعرّف على المتناظرين', 'Connect with curious minds and discover your potential.': 'تواصل مع عقول فضولية واكتشف إمكاناتك.', 'WORKSHOP': 'ورشة عمل', 'COMMUNITY': 'المجتمع', 'Illustrative event cards — official dates and registration details can be added by the club.': 'هذه نماذج توضيحية للفعاليات؛ ويمكن للنادي إضافة المواعيد الرسمية وتفاصيل التسجيل.', 'FIND YOUR PEOPLE': 'اعثر على مجتمعك', 'Curiosity brings us together.': 'الفضول يجمعنا.', 'Conversation takes us further.': 'والحوار يدفعنا إلى الأمام.', 'Meet people who challenge your thinking, support your growth, and inspire you to see beyond the obvious.': 'تعرّف على أشخاص يوسّعون تفكيرك ويدعمون تطورك ويلهمونك لرؤية ما وراء المألوف.', '01 — Open minds': '01 — عقول منفتحة', '02 — Brave conversations': '02 — حوارات جريئة', '03 — Shared growth': '03 — نمو مشترك', 'Meet Your Community': 'تعرّف على مجتمعك', 'YOUR NEXT CHAPTER STARTS HERE': 'فصل جديد من رحلتك يبدأ هنا', 'Your voice belongs': 'صوتك يستحق أن يكون', 'in': 'جزءًا من', 'the conversation.': 'الحوار.', "You don't need to be an expert to begin. You just need to be curious.": 'لا تحتاج إلى أن تكون خبيرًا لتبدأ؛ كل ما تحتاج إليه هو الفضول.', "Let's Get Talking": 'هيا نبدأ الحوار', 'BACK TO TOP ↑': 'العودة إلى الأعلى ↑', 'BUILT ON IDEAS. UNITED BY DEBATE.': 'تجمعنا الأفكار وتوحّدنا المناظرات.', 'Light mode': 'الوضع الفاتح', 'Dark mode': 'الوضع الداكن'};

function App() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('buc-debate-theme') || 'dark';
    } catch {
      return 'dark';
    }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [applicationOpen, setApplicationOpen] = useState(false);

  const [application, setApplication] = useState({
    full_name: null,
    email: '',
    phone: '',
    student_id: null,
    faculty: null,
    academic_year: null,
    motivation: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [formMessage, setFormMessage] = useState(null);

  const [authUser, setAuthUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({
    full_name: null,
    email: '',
    password: '',
    student_id: null,
    faculty: null,
    academic_year: ''
  });

  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('buc-debate-language') === 'ar' ? 'ar' : 'en';
    } catch {
      return 'en';
    }
  });
  const isAr = lang === 'ar';
  const translate = (value) => isAr ? (AR[value] || value) : value;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('buc-debate-language', lang);
    } catch (error) {
      console.warn('Could not persist preference:', error);
    }
  }, [lang, isAr]);


  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try {
      localStorage.setItem('buc-debate-theme', theme);
    } catch (error) {
      console.warn('Could not persist preference:', error);
    }
  }, [theme]);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) console.error('Session restore error:', error);
      if (mounted) setAuthUser(data?.session?.user ?? null);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setAuthUser(session?.user ?? null);
      }
    );

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!applicationOpen) return;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setApplicationOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [applicationOpen]);



  const handleApplicationChange = (event) => {
    const { name, value } = event.target;
    setApplication(current => ({ ...current, [name]: value }));
  };

  const handleAuthChange = (event) => {
    const { name, value } = event.target;
    setAuthForm(current => ({ ...current, [name]: value }));
  };

  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    setFormMessage(null);
    setSubmitting(true);

    try {
      const email = authForm.email.trim().toLowerCase();

      if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: authForm.password,
          options: {
            data: {
              full_name: authForm.full_name.trim(),
              student_id: authForm.student_id.trim(),
              faculty: authForm.faculty.trim(),
              academic_year: authForm.academic_year.trim()
            },
            emailRedirectTo: window.location.origin
          }
        });

        if (error) throw error;

        if (data.session) {
          setAuthUser(data.user);
          setFormMessage({
            type: 'success',
            text: isAr
              ? 'تم إنشاء الحساب بنجاح.'
              : 'Your account has been created successfully.'
          });
        } else {
          setAuthMode('login');
          setFormMessage({
            type: 'success',
            text: isAr
              ? 'تم إنشاء الحساب. راجع بريدك الإلكتروني واضغط رابط التأكيد قبل تسجيل الدخول.'
              : 'Account created. Check your email and confirm your address before signing in.'
          });
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password: authForm.password
        });

        if (error) throw error;

        setAuthUser(data.user);
        setFormMessage({
          type: 'success',
          text: isAr ? 'تم تسجيل الدخول بنجاح.' : 'Signed in successfully.'
        });
      }
    } catch (error) {
      console.error('Authentication error:', error);

      const errorText = String(error?.message || '').toLowerCase();
      let message = isAr
        ? 'تعذر إتمام العملية. راجع البيانات وحاول مرة أخرى.'
        : 'Could not complete the request. Check your details and try again.';

      if (authMode === 'signup' && (
        errorText.includes('duplicate key') ||
        errorText.includes('profiles_student_id_key') ||
        errorText.includes('student_id')
      )) {
        message = isAr
          ? 'الرقم الجامعي مستخدم بالفعل. راجع الرقم أو تواصل مع إدارة النادي.'
          : 'This university ID is already registered. Check the ID or contact the club team.';
      } else if (
        errorText.includes('already registered') ||
        errorText.includes('user already exists')
      ) {
        message = isAr
          ? 'هذا البريد الإلكتروني مسجل بالفعل. حاول تسجيل الدخول.'
          : 'This email is already registered. Try signing in.';
      } else if (
        errorText.includes('email not confirmed')
      ) {
        message = isAr
          ? 'يجب تأكيد البريد الإلكتروني من الرابط المرسل إليك.'
          : 'Please confirm your email using the link we sent you.';
      }

      setFormMessage({ type: 'error', text: message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    setSubmitting(true);
    setFormMessage(null);

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('Sign out error:', error);
      setFormMessage({
        type: 'error',
        text: isAr ? 'تعذر تسجيل الخروج.' : 'Could not sign out.'
      });
    } else {
      setAuthUser(null);
      setAuthMode('login');
      setFormMessage(null);
    }

    setSubmitting(false);
  };

  const handleApplicationSubmit = async (event) => {
    event.preventDefault();
    setFormMessage(null);

    if (!authUser?.email_confirmed_at) {
      setFormMessage({
        type: 'error',
        text: isAr
          ? 'يجب تأكيد بريدك الإلكتروني أولًا.'
          : 'Please confirm your email address before applying.'
      });
      return;
    }

    setSubmitting(true);

    try {
      const { error } = await supabase.rpc('submit_membership_application', {
        p_full_name: (application.full_name ?? authUser.user_metadata?.full_name ?? '').trim(),
        p_phone: application.phone.trim() || null,
        p_student_id: (application.student_id ?? authUser.user_metadata?.student_id ?? '').trim() || null,
        p_faculty: (application.faculty ?? authUser.user_metadata?.faculty ?? '').trim() || null,
        p_academic_year: (application.academic_year ?? authUser.user_metadata?.academic_year ?? '').trim() || null,
        p_motivation: application.motivation.trim() || null
      });

      if (error) throw error;

      setApplication({
        full_name: '',
        email: '',
        phone: '',
        student_id: '',
        faculty: '',
        academic_year: null,
        motivation: ''
      });

      setFormMessage({
        type: 'success',
        text: isAr
          ? 'تم استلام طلبك بنجاح. طلبك الآن قيد المراجعة.'
          : 'Your application was submitted successfully. It is now pending review.'
      });
    } catch (error) {
      console.error('Membership application error:', error);
      setFormMessage({
        type: 'error',
        text: isAr
          ? 'تعذر إرسال الطلب. ربما لديك طلب معلّق بالفعل أو أن بياناتك تحتاج إلى مراجعة.'
          : 'We could not submit your application. You may already have a pending application or need to review your details.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="site-shell" dir={isAr ? "rtl" : "ltr"}>
      <div className="announcement">
        <span className="announcement-dot" />
        <span>{translate('THINK BOLDLY. SPEAK CONFIDENTLY. LEAD FEARLESSLY.')}</span>
        <ArrowUpRight size={14} />
      </div>

      <header className="header">
        <a className="brand" href="#home" onClick={closeMenu} aria-label="BUC Debate Club home">
          <div className="brand-mark">
            <span className="brand-b">B</span>
            <span className="brand-c">C</span>
            <span className="brand-line" />
          </div>
          <div className="brand-copy">
            <strong>BUC <span>DEBATE</span></strong>
            <small>CLUB · THINK BEYOND</small>
          </div>
        </a>

        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={menuOpen ? 'nav nav-open' : 'nav'}>
          <a href="#home" onClick={closeMenu}>{translate('Home')}</a>
          <a href="#about" onClick={closeMenu}>{translate('About Us')}</a>
          <a href="#pillars" onClick={closeMenu}>{translate('What We Do')}</a>
          <a href="#events" onClick={closeMenu}>{translate('Events')}</a>
          <a href="#community" onClick={closeMenu}>{translate('Our Community')}</a>
        </nav>

        <div className="header-actions">
          <button
            className="language-toggle"
            type="button"
            onClick={() => setLang(current => current === 'en' ? 'ar' : 'en')}
            aria-label={isAr ? 'Switch to English' : 'التبديل إلى العربية'}
            title={isAr ? 'English' : 'العربية'}
          >
            {isAr ? 'EN' : 'عربي'}
          </button>

          <button className="theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <a className="button button-gold header-join" href="#join">
            Join the Club <ArrowUpRight size={16} />
          </a>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-image" role="img" aria-label="University students participating in a formal debate" />
          <div className="hero-overlay" />
          <div className="hero-content">
            <div className="eyebrow"><span /> {translate('BEYOND WORDS. BEYOND LIMITS.')}</div>
            <h1>{translate('Ideas have power.')}<br />{translate('Make yours')} <span>{translate('matter.')}</span></h1>
            <p className="hero-ar" lang="ar" dir="rtl">كل فكرة تستحق أن تُسمع، وكل صوت قادر على إحداث فرق.</p>
            <p className="hero-description">
              {translate('A community of curious minds, bold voices, and future leaders.')} {translate('Discover the power of debate and find your voice.')}
            </p>
            <div className="hero-actions">
              <a href="#join" className="button button-gold">{translate('Discover Your Voice')} <ArrowUpRight size={17} /></a>
              <a href="#about" className="button button-outline"><span className="play-icon">▶</span> {translate('Explore Our World')}</a>
            </div>
            <div className="hero-bottom">
              <div className="hero-social-proof">
                <div className="avatar-stack"><span>B</span><span>D</span><span>+</span></div>
                <div><strong>{translate('A community that thinks differently.')}</strong><small>{translate('One voice can start a movement.')}</small></div>
              </div>
              <a className="scroll-cue" href="#about">{translate('SCROLL TO EXPLORE')} <ChevronDown size={15} /></a>
            </div>
          </div>
          <div className="hero-side-label">BUC DEBATE CLUB · EST. FOR THE BOLD</div>
          <div className="hero-index"><span>01</span> / 04</div>
        </section>

        <section className="stats-strip" aria-label="Our values">
          <div><span className="stat-icon"><Mic2 size={20} /></span><strong>{translate('FIND YOUR VOICE')}</strong></div>
          <i />
          <div><span className="stat-icon"><Brain size={20} /></span><strong>{translate('CHALLENGE IDEAS')}</strong></div>
          <i />
          <div><span className="stat-icon"><Trophy size={20} /></span><strong>{translate('LEAD WITH PURPOSE')}</strong></div>
          <i />
          <div><span className="stat-icon"><Users size={20} /></span><strong>{translate('GROW TOGETHER')}</strong></div>
        </section>

        <section className="section about-section" id="about">
          <div className="section-heading">
            <div className="eyebrow"><span /> {translate('WHO WE ARE')}</div>
            <h2>{translate('More than a club.')}<br /><span>{translate('A different way of thinking.')}</span></h2>
          </div>
          <div className="about-copy">
            <p className="lead">We believe the future belongs to those who can think critically, communicate clearly, and listen openly.</p>
            <p>BUC Debate Club brings students together to question ideas, explore perspectives, and turn conversations into opportunities for growth.</p>
            <a href="#pillars" className="text-link">{translate('Discover our mission')} <ArrowRight size={17} /></a>
          </div>
          <div className="about-visual">
            <div className="about-photo" />
            <div className="quote-card"><Quote size={24} /><p>The goal isn't just to win an argument. It's to understand the world a little better.</p><span>{translate('OUR PHILOSOPHY')}</span></div>
            <div className="round-seal"><span>THINK<br />SPEAK<br />INSPIRE</span><ArrowUpRight size={23} /></div>
          </div>
        </section>

        <section className="section pillars-section" id="pillars">
          <div className="section-topline">
            <div><div className="eyebrow"><span /> {translate('WHAT WE BUILD')}</div><h2>{translate('Skills that stay')}<br /><span>{translate('with you.')}</span></h2></div>
            <p>Every debate is a chance to grow. Every conversation opens a door.</p>
          </div>
          <div className="feature-grid">
            {features.map(({ icon: Icon, number, title, ar, text }) => (
              <article className="feature-card" key={number}>
                <div className="feature-top"><span>{number} / 03</span><Icon size={25} strokeWidth={1.5} /></div>
                <div className="feature-icon"><Icon size={27} /></div>
                <h3>{translate(title)}</h3>
                <span className="feature-ar" lang="ar">{isAr ? ar : ''}</span>
                <p>{translate(text)}</p>
                <a href="#join" aria-label={`Explore ${title}`}><ArrowUpRight size={19} /></a>
              </article>
            ))}
          </div>
        </section>

        <section className="statement-section">
          <div className="statement-pattern" />
          <div className="eyebrow"><span /> OUR BELIEF</div>
          <h2>Don't just have<br />an opinion. <span>Own it.</span></h2>
          <p>Question more. Listen better. Speak with purpose.</p>
          <a href="#join" className="button button-gold">Take Your First Step <ArrowUpRight size={17} /></a>
        </section>

        <section className="section events-section" id="events">
          <div className="section-topline">
            <div><div className="eyebrow"><span /> WHAT'S HAPPENING</div><h2>{translate('Ideas in action.')}<br /><span>{translate('Moments that matter.')}</span></h2></div>
            <a href="#join" className="text-link">{translate('Explore all events')} <ArrowRight size={17} /></a>
          </div>
          <div className="events-grid">
            {events.map((event, index) => (
              <article className="event-card" key={event.title}>
                <div className="event-date"><strong>{event.date}</strong><span>{isAr ? 'نوفمبر' : event.month}</span></div>
                <div className="event-body">
                  <span className="event-type"><CalendarDays size={13} /> {translate(event.type)}</span>
                  <h3>{translate(event.title)}</h3>
                  <p>{translate(event.text)}</p>
                  <a href="#join" aria-label={`Learn more about ${event.title}`}><ArrowUpRight size={18} /></a>
                </div>
                <span className="event-index">0{index + 1}</span>
              </article>
            ))}
          </div>
          <p className="events-note">{translate('Illustrative event cards — official dates and registration details can be added by the club.')}</p>
        </section>

        <section className="community-section" id="community">
          <div className="community-image" />
          <div className="community-copy">
            <div className="eyebrow"><span /> FIND YOUR PEOPLE</div>
            <h2>{translate('Curiosity brings us together.')}<br /><span>{translate('Conversation takes us further.')}</span></h2>
            <p>Meet people who challenge your thinking, support your growth, and inspire you to see beyond the obvious.</p>
            <div className="community-points"><span>01 — Open minds</span><span>02 — Brave conversations</span><span>03 — Shared growth</span></div>
            <a href="#join" className="button button-gold">{translate('Meet Your Community')} <ArrowUpRight size={17} /></a>
          </div>
        </section>

        <section className="join-section" id="join">
          <div className="join-decoration">B<span>D</span>C</div>
          <div className="eyebrow"><span /> YOUR NEXT CHAPTER STARTS HERE</div>
          <h2>{translate('Your voice belongs')}<br />{translate('in')} <span>{translate('the conversation.')}</span></h2>
          <p>You don't need to be an expert to begin. You just need to be curious.</p>
          <button
            className="button button-gold membership-open-button"
            type="button"
            onClick={() => { setFormMessage(null); setApplicationOpen(true); }}
          >
            {isAr ? 'قدّم طلب الانضمام' : 'Apply for Membership'}
            <ArrowUpRight size={18} />
          </button>

          {applicationOpen && (
            <div
              className="membership-modal-backdrop"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setApplicationOpen(false);
              }}
            >
              <section className="membership-modal" role="dialog" aria-modal="true" aria-labelledby="membership-modal-title">
                <div className="membership-modal-header">
                  <div className="membership-modal-brand">
                    <div className="brand-mark">
                      <span className="brand-b">B</span>
                      <span className="brand-c">C</span>
                      <span className="brand-line" />
                    </div>
                    <div className="brand-copy">
                      <strong>BUC <span>DEBATE</span></strong>
                      <small>CLUB · THINK BEYOND</small>
                    </div>
                  </div>
                  <button
                    className="membership-modal-close"
                    type="button"
                    onClick={() => setApplicationOpen(false)}
                    aria-label={isAr ? 'إغلاق' : 'Close'}
                  >
                    <X size={21} />
                  </button>
                </div>

                <div className="membership-modal-intro">
                  <span className="eyebrow">
                    <span /> {isAr ? 'خطوتك الأولى' : 'YOUR FIRST STEP'}
                  </span>
                  <h3 id="membership-modal-title">
                    {isAr ? 'طلب الانضمام إلى النادي' : 'Membership Application'}
                  </h3>
                  <p>
                    {isAr
                      ? 'املأ البيانات التالية وسيراجع فريق النادي طلبك.'
                      : 'Complete the details below and our club team will review your application.'}
                  </p>
                </div>

                <div className="membership-form">
                  {!authUser ? (
                    <form onSubmit={handleAuthSubmit}>
                      {authMode === 'signup' && (
                        <label>
                          {isAr ? 'الاسم بالكامل' : 'Full name'} *
                          <input
                            name="full_name"
                            value={authForm.full_name}
                            onChange={handleAuthChange}
                            required
                            maxLength={120}
                            autoComplete="name"
                          />
                        </label>
                      )}

                      {authMode === 'signup' && (
                        <>
                          <label>
                            {isAr ? 'الرقم الجامعي' : 'University ID'} *
                            <input
                              name="student_id"
                              value={authForm.student_id}
                              onChange={handleAuthChange}
                              required
                              maxLength={60}
                            />
                          </label>

                          <label>
                            {isAr ? 'الكلية' : 'Faculty'} *
                            <input
                              name="faculty"
                              value={authForm.faculty}
                              onChange={handleAuthChange}
                              required
                              maxLength={120}
                            />
                          </label>

                          <label>
                            {isAr ? 'السنة الدراسية' : 'Academic Year'} *
                            <input
                              name="academic_year"
                              value={authForm.academic_year}
                              onChange={handleAuthChange}
                              required
                              maxLength={60}
                            />
                          </label>
                        </>
                      )}

                      <label>
                        {isAr ? 'البريد الإلكتروني' : 'Email address'} *
                        <input
                          name="email"
                          type="email"
                          value={authForm.email}
                          onChange={handleAuthChange}
                          required
                          maxLength={254}
                          autoComplete="email"
                        />
                      </label>

                      <label>
                        {isAr ? 'كلمة المرور' : 'Password'} *
                        <input
                          name="password"
                          type="password"
                          value={authForm.password}
                          onChange={handleAuthChange}
                          required
                          minLength={8}
                          autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                        />
                      </label>

                      <button
                        className="button button-gold membership-submit"
                        type="submit"
                        disabled={submitting}
                      >
                        {submitting
                          ? (isAr ? 'جارٍ التنفيذ...' : 'Please wait...')
                          : authMode === 'signup'
                            ? (isAr ? 'إنشاء حساب' : 'Create Account')
                            : (isAr ? 'تسجيل الدخول' : 'Sign In')}
                        <ArrowUpRight size={18} />
                      </button>

                      <button
                        className="text-link"
                        type="button"
                        onClick={() => {
                          setAuthMode(current => current === 'signup' ? 'login' : 'signup');
                          setFormMessage(null);
                        }}
                      >
                        {authMode === 'signup'
                          ? (isAr ? 'لديك حساب بالفعل؟ سجّل الدخول' : 'Already have an account? Sign in')
                          : (isAr ? 'ليس لديك حساب؟ أنشئ حسابًا جديدًا' : 'New here? Create an account')}
                      </button>
                    </form>
                  ) : !authUser.email_confirmed_at ? (
                    <div className="membership-auth-notice">
                      <h4>{isAr ? 'تأكيد البريد الإلكتروني مطلوب' : 'Email confirmation required'}</h4>
                      <p>
                        {isAr
                          ? `أرسلنا رابط تأكيد إلى ${authUser.email || ''}. افتح بريدك واضغط على الرابط، ثم سجّل الدخول.`
                          : `A confirmation link was sent to ${authUser.email || 'your email'}. Open your inbox, confirm your address, then sign in.`}
                      </p>
                      <button
                        className="button button-outline membership-submit"
                        type="button"
                        onClick={handleSignOut}
                        disabled={submitting}
                      >
                        {isAr ? 'تسجيل الخروج' : 'Sign Out'}
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="membership-auth-notice">
                        <p>
                          {isAr ? 'تم تسجيل الدخول بالبريد المؤكد:' : 'Signed in with verified email:'}
                          <strong> {authUser.email}</strong>
                        </p>
                        <button
                          className="text-link"
                          type="button"
                          onClick={handleSignOut}
                          disabled={submitting}
                        >
                          {isAr ? 'تسجيل الخروج' : 'Sign Out'}
                        </button>
                      </div>

                      <form onSubmit={handleApplicationSubmit}>
                        <div className="membership-form-grid">
                          <label>
                            {isAr ? 'الاسم بالكامل' : 'Full name'} *
                            <input
                              name="full_name"
                              value={application.full_name ?? authUser.user_metadata?.full_name ?? ''}
                              onChange={handleApplicationChange}
                              required
                              maxLength={120}
                              autoComplete="name"
                            />
                          </label>

                          <label>
                            {isAr ? 'رقم الهاتف' : 'Phone number'}
                            <input
                              name="phone"
                              type="tel"
                              value={application.phone}
                              onChange={handleApplicationChange}
                              maxLength={30}
                              autoComplete="tel"
                            />
                          </label>

                          <label>
                            {isAr ? 'الرقم الجامعي' : 'Student ID'}
                            <input
                              name="student_id"
                              value={application.student_id ?? authUser.user_metadata?.student_id ?? ''}
                              onChange={handleApplicationChange}
                              maxLength={60}

                              required/>
                          </label>

                          <label>
                            {isAr ? 'الكلية' : 'Faculty'}
                            <input
                              name="faculty"
                              value={application.faculty ?? authUser.user_metadata?.faculty ?? ''}
                              onChange={handleApplicationChange}
                              maxLength={120}

                              required/>
                          </label>

                          <label>
                            {isAr ? 'السنة الدراسية' : 'Academic year'}
                            <input
                              name="academic_year"
                              value={application.academic_year ?? authUser.user_metadata?.academic_year ?? ''}
                              onChange={handleApplicationChange}
                              maxLength={60}

                              required/>
                          </label>

                          <label className="membership-full-width">
                            {isAr ? 'لماذا تريد الانضمام إلى النادي؟' : 'Why do you want to join the club?'}
                            <textarea
                              name="motivation"
                              value={application.motivation}
                              onChange={handleApplicationChange}
                              rows={4}
                              maxLength={1500}
                            />
                          </label>
                        </div>

                        <button
                          className="button button-gold membership-submit"
                          type="submit"
                          disabled={submitting}
                        >
                          {submitting
                            ? (isAr ? 'جارٍ إرسال الطلب...' : 'Submitting...')
                            : (isAr ? 'إرسال طلب العضوية' : 'Submit Membership Application')}
                          <ArrowUpRight size={18} />
                        </button>
                      </form>
                    </>
                  )}

                  {formMessage && (
                    <p className={`membership-message ${formMessage.type}`} role="status">
                      {formMessage.text}
                    </p>
                  )}
                </div>
              </section>
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        <div className="footer-main">
          <a className="brand footer-brand" href="#home">
            <div className="brand-mark"><span className="brand-b">B</span><span className="brand-c">C</span><span className="brand-line" /></div>
            <div className="brand-copy"><strong>BUC <span>DEBATE</span></strong><small>CLUB · THINK BEYOND</small></div>
          </a>
          <p>Better arguments.<br />Stronger minds. A brighter future.</p>
          <div className="footer-socials">
            <a href="#community" aria-label="ArrowUpRight"><ArrowUpRight size={18} /></a>
            <a href="#community" aria-label="LinkedIn"><Users size={18} /></a>
            <a href="#community" aria-label="Users"><Users size={18} /></a>
            <a href="mailto:debateclub@buc.edu.eg" aria-label="Email"><Mail size={18} /></a>
          </div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} BUC Debate Club. All rights reserved.</span><a href="#home">{translate('BACK TO TOP ↑')}</a><span>{translate('BUILT ON IDEAS. UNITED BY DEBATE.')}</span></div>
      </footer>

      <button className="floating-theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
        {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
        <span>{translate(theme === 'dark' ? 'Light mode' : 'Dark mode')}</span>
      </button>
    </div>
  );
}

export default App;
