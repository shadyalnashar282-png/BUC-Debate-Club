import { useEffect, useState } from 'react';
import {
  LayoutDashboard, Newspaper, Network, Users,
  CalendarDays, ShieldCheck, Search, LogOut,
  LoaderCircle, LockKeyhole
} from 'lucide-react';
import { supabase } from '../lib/supabase';

const modules = [
  ['overview', 'نظرة عامة', LayoutDashboard],
  ['content', 'إدارة المحتوى', Newspaper],
  ['committees', 'اللجان والفرق', Network],
  ['members', 'الأعضاء والطلبات', Users],
  ['events', 'الفعاليات والحضور', CalendarDays],
  ['security', 'الأمان والصلاحيات', ShieldCheck],
  ['search', 'البحث الشامل', Search],
];

export default function AdminApp() {
  const [session, setSession] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [recovering, setRecovering] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [page, setPage] = useState('overview');

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setMessage('تعذر استعادة جلسة الدخول.');
      setSession(data?.session ?? null);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, next) => {
        if (active) {
          if (_event === 'PASSWORD_RECOVERY') setRecovering(true);
          setSession(next);
          setRole(null);
          setMessage('');
        }
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function checkRole() {
      if (!session?.user) {
        setRole(null);
        return;
      }

      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', session.user.id);

      if (!active) return;

      if (error) {
        setRole('error');
        setMessage('تعذر التحقق من صلاحيات الحساب.');
        return;
      }

      const roles = (data ?? []).map((item) => item.role);
      const allowed = roles.find((item) =>
        ['super_admin', 'admin'].includes(item)
      );

      setRole(allowed ?? 'denied');
      if (!allowed) setMessage('حسابك لا يمتلك صلاحية دخول الإدارة.');
    }

    checkRole();
    return () => { active = false; };
  }, [session]);

  async function login(event) {
    event.preventDefault();
    setMessage('');
    const { error } = await supabase.auth.signInWithPassword({
      email, password
    });
    if (error) {
      const code = error.code || '';
      if (code === 'email_not_confirmed') {
        setMessage('البريد الإلكتروني غير مؤكد. راجع رسالة التأكيد.');
      } else if (code === 'invalid_credentials') {
        setMessage('البريد الإلكتروني أو كلمة المرور غير صحيحة، أو الحساب غير موجود.');
      } else {
        setMessage(`تعذر تسجيل الدخول: ${error.message}`);
      }
    }
  }

  async function sendRecovery() {
    if (!email.trim()) {
      setMessage('اكتب البريد الإلكتروني أولاً.');
      return;
    }

    setMessage('');
    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      { redirectTo: `${window.location.origin}/admin.html?reset=1` }
    );

    setMessage(error
      ? `تعذر إرسال رابط الاستعادة: ${error.message}`
      : 'لو الحساب مسجل، هيوصلك رابط استعادة كلمة المرور على البريد.');
  }

  async function saveNewPassword(event) {
    event.preventDefault();

    if (newPassword.length < 8) {
      setMessage('كلمة المرور لازم تكون 8 أحرف على الأقل.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage('تأكيد كلمة المرور غير مطابق.');
      return;
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (error) {
      setMessage(`تعذر تحديث كلمة المرور: ${error.message}`);
      return;
    }

    setMessage('تم تحديث كلمة المرور. يمكنك الآن الدخول.');
    setRecovering(false);
    setPassword('');
    setNewPassword('');
    setConfirmPassword('');
  }

  async function logout() {
    await supabase.auth.signOut();
    setSession(null);
    setRole(null);
    setRecovering(false);
  }

  if (!recovering && (loading || (session && role === null))) {
    return <div className="admin-loading">
      <LoaderCircle className="spin" size={32}/>
      <p>جارٍ التحقق من الحساب والصلاحيات...</p>
    </div>;
  }

  if (recovering) {
    return <main className="login-page">
      <section className="login-card">
        <div className="brand-mark">BC</div>
        <span className="eyebrow">BUC DEBATE CLUB</span>
        <h1>تعيين كلمة مرور جديدة</h1>
        <p>اكتب كلمة المرور الجديدة لحسابك الإداري.</p>
        <form onSubmit={saveNewPassword}>
          <label>كلمة المرور الجديدة
            <input type="password" minLength="8" value={newPassword}
              onChange={e => setNewPassword(e.target.value)} required/>
          </label>
          <label>تأكيد كلمة المرور
            <input type="password" minLength="8" value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)} required/>
          </label>
          <button className="gold-button">حفظ كلمة المرور</button>
        </form>
        {message && <p className="error-message">{message}</p>}
      </section>
    </main>;
  }

  if (!session || role !== 'admin' && role !== 'super_admin') {
    return <main className="login-page">
      <section className="login-card">
        <div className="brand-mark">BC</div>
        <span className="eyebrow">BUC DEBATE CLUB</span>
        <h1>{session ? 'الدخول غير مصرح' : 'بوابة الإدارة'}</h1>
        <p>{session
          ? 'هذا الحساب لا يمتلك صلاحية إدارة النادي.'
          : 'سجّل الدخول بحساب إداري معتمد.'}</p>

        {!session && <form onSubmit={login}>
          <label>البريد الإلكتروني
            <input type="email" value={email}
              onChange={e => setEmail(e.target.value)} required/>
          </label>
          <label>كلمة المرور
            <input type="password" value={password}
              onChange={e => setPassword(e.target.value)} required/>
          </label>
          <button className="gold-button">تسجيل الدخول</button>
          <button type="button" className="logout-button"
            onClick={sendRecovery}>
            نسيت كلمة المرور؟ إرسال رابط الاستعادة
          </button>
        </form>}

        {message && <p className="error-message">{message}</p>}
        {session && <button className="gold-button" onClick={logout}>تسجيل الخروج</button>}
        <a href="/">العودة إلى الموقع العام</a>
      </section>
    </main>;
  }

  const current = modules.find(item => item[0] === page) ?? modules[0];
  const Icon = current[2];

  return <div className="admin-layout">
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-mark">BC</div>
        <div><strong>BUC DEBATE</strong><small>ADMINISTRATION</small></div>
      </div>
      <p className="nav-caption">مساحة العمل</p>
      <nav>
        {modules.map(([id, label, ItemIcon]) =>
          <button key={id} onClick={() => setPage(id)}
            className={page === id ? 'nav-item active' : 'nav-item'}>
            <ItemIcon size={19}/>{label}
          </button>
        )}
      </nav>
      <div className="sidebar-bottom">
        <span className="role-label"><ShieldCheck size={16}/>
          {role === 'super_admin' ? 'Super Admin' : 'Administrator'}
        </span>
        <button className="logout-button" onClick={logout}>
          <LogOut size={17}/> تسجيل الخروج
        </button>
        <a href="/">عرض الموقع العام ↗</a>
      </div>
    </aside>

    <main className="admin-main">
      <header className="topbar">
        <span>BUC / {current[1]}</span>
        <span className="user-email">{session.user.email}</span>
      </header>
      <section className="dashboard-content">
        <div className="page-heading">
          <span className="eyebrow">CONTROL CENTER</span>
          <h1>{current[1]}</h1>
          <p>مركز إدارة وتشغيل نادي المناظرات بجامعة بدر.</p>
        </div>

        {page === 'overview' ? <>
          <div className="welcome-panel">
            <div>
              <span>BUC DEBATE CLUB</span>
              <h2>مرحبًا بك في مركز الإدارة</h2>
              <p>إدارة محتوى النادي وأعضائه ولجانه وفعالياته من مكان واحد.</p>
            </div>
            <LayoutDashboard size={48}/>
          </div>
          <h2 className="section-title">وحدات الإدارة</h2>
          <div className="module-grid">
            {modules.slice(1).map(([id, label, ItemIcon]) =>
              <button className="module-card" key={id} onClick={() => setPage(id)}>
                <ItemIcon size={25}/>
                <strong>{label}</strong>
                <span>فتح الوحدة ←</span>
              </button>
            )}
          </div>
        </> : <div className="module-placeholder">
          <Icon size={38}/>
          <h2>{current[1]}</h2>
          <p>تم إنشاء مدخل الوحدة. وظائف الإدارة وربط البيانات ستُنفذ في خطواتها التالية.</p>
        </div>}
        <div className="secure-note"><LockKeyhole size={15}/> جلسة موثقة عبر Supabase</div>
      </section>
    </main>
  </div>;
}
