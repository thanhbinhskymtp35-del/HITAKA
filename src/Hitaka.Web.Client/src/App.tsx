import { useEffect, useState, useRef } from 'react';
import { Link, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Compass,
  Eye,
  FileText,
  Globe,
  Leaf,
  Mail,
  MapPin,
  Menu,
  Phone,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Sprout,
  Target,
  Truck,
  Users,
  X,
  Zap,
} from 'lucide-react';
import axios from 'axios';
import { SEO } from './components/SEO';
import {
  getOrganizationSchema,
  getLocalBusinessSchema,
  getWebSiteSchema,
  getProductSchema,
  getArticleSchema,
  getBreadcrumbSchema,
} from './utils/schema';
import { startSignalR, onRealtimeEvent } from './services/realtime';
import './catalog.css';
import './about.css';
import './home.css';
import './overrides.css';
import './detail-overrides.css';
import './contact.css';
import './contact-logo.css';

type Category = { id: number; name: string; slug: string; description?: string };
type Product = {
  id: number;
  name: string;
  slug: string;
  composition?: string;
  usageInstructions?: string;
  dosage?: string;
  imageUrl?: string;
  category?: Category;
  categoryName?: string;
};
type ArticleCategory = { id: number; name: string; slug: string };
type Article = {
  id: number;
  title: string;
  slug: string;
  summary?: string;
  content: string;
  thumbnail?: string;
  categoryId: number;
  category?: ArticleCategory;
  createdAt: string;
};

const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const api = axios.create({ baseURL: apiBase });
const assetUrl = (path?: string) =>
  path?.startsWith('http') ? path : path ? `${apiBase.replace(/\/api$/, '')}${path}` : undefined;
const images = [
  'https://images.unsplash.com/photo-1492496913980-501348b61469?w=900',
  'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=900',
  'https://images.unsplash.com/photo-1589923188900-85dae523342b?w=900',
];

function Header() {
  const [open, setOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [articleCategories, setArticleCategories] = useState<ArticleCategory[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [headerQuery, setHeaderQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const loadData = () => {
    Promise.all([api.get('/categories'), api.get('/article-categories'), api.get('/products')])
      .then(([c, a, p]) => {
        setCategories(c.data);
        setArticleCategories(a.data);
        setAllProducts(p.data);
      })
      .catch(() => undefined);
  };

  useEffect(() => {
    loadData();
    startSignalR();

    const unsubCat = onRealtimeEvent('CategoryChanged', () => loadData());
    const unsubArticleCat = onRealtimeEvent('ArticleCategoryChanged', () => loadData());
    const unsubProd = onRealtimeEvent('ProductChanged', () => loadData());

    return () => {
      unsubCat();
      unsubArticleCat();
      unsubProd();
    };
  }, []);

  // Click outside / Esc to close search dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleToggleSearch = () => {
    setSearchOpen((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => searchInputRef.current?.focus(), 120);
      } else {
        setHeaderQuery('');
      }
      return next;
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (headerQuery.trim()) {
      navigate(`/san-pham?search=${encodeURIComponent(headerQuery.trim())}`);
      setSearchOpen(false);
      setHeaderQuery('');
    }
  };

  const cleanQuery = headerQuery.trim().toLowerCase();
  const suggestions = cleanQuery
    ? allProducts
        .filter(
          (p) =>
            p.name.toLowerCase().includes(cleanQuery) ||
            (p.composition || '').toLowerCase().includes(cleanQuery) ||
            (p.dosage || '').toLowerCase().includes(cleanQuery) ||
            (p.categoryName || p.category?.name || '').toLowerCase().includes(cleanQuery)
        )
        .slice(0, 5)
    : [];

  return (
    <>
      <div className="topbar">
        <span>
          Đồng hành cùng nông nghiệp Việt Nam
          <span className="topbar-live" title="Kết nối đồng bộ trực tiếp qua SignalR">
            <span className="topbar-pulse"></span> Trực tiếp
          </span>
        </span>
        <span>Hotline: 0272.3817.556</span>
      </div>
      <header>
        <Link className="brand" to="/" title="Trang chủ HITAKA JSC">
          <span className="mark">
            <Leaf size={22} />
          </span>
          <span>
            HITAKA<small>AGRICULTURE SOLUTIONS</small>
          </span>
        </Link>
        <button
          className="mobile-menu"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav className={open ? 'show' : ''} aria-label="Điều hướng chính">
          <Link to="/gioi-thieu">Giới thiệu</Link>
          <div className="nav-dropdown">
            <Link to="/san-pham">
              Sản phẩm <ChevronDown size={14} />
            </Link>
            <div className="dropdown-menu">
              {categories.map((c) => (
                <Link key={c.id} to={`/san-pham?category=${c.slug}`}>
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
          <Link to="/gioi-thieu#network">Hệ thống phân phối</Link>
          <div className="nav-dropdown">
            <Link to="/tin-tuc">
              Tin tức <ChevronDown size={14} />
            </Link>
            <div className="dropdown-menu">
              {articleCategories.map((c) => (
                <Link key={c.id} to={`/tin-tuc?category=${c.id}`}>
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
          <Link to="/lien-he">Liên hệ</Link>
        </nav>

        <div className="header-actions">
          {/* Nút Kính Lúp & Thanh Tìm Kiếm Header Co Giãn */}
          <div className="header-search-wrap" ref={searchContainerRef}>
            {!searchOpen ? (
              <button
                className="header-search-trigger"
                onClick={handleToggleSearch}
                title="Tìm kiếm sản phẩm nhanh"
                aria-label="Mở tìm kiếm sản phẩm"
              >
                <Search size={19} />
              </button>
            ) : (
              <form className="header-search-box" onSubmit={handleSearchSubmit}>
                <button type="submit" className="search-submit-btn" aria-label="Tìm kiếm">
                  <Search size={17} />
                </button>
                <input
                  ref={searchInputRef}
                  type="text"
                  value={headerQuery}
                  onChange={(e) => setHeaderQuery(e.target.value)}
                  placeholder="Tìm sản phẩm, thành phần..."
                  aria-label="Tìm kiếm sản phẩm"
                />
                <button
                  type="button"
                  className="search-close-btn"
                  onClick={handleToggleSearch}
                  aria-label="Đóng thanh tìm kiếm"
                >
                  <X size={15} />
                </button>
              </form>
            )}

            {/* Dropdown Gợi Ý & Hiển Thị Hình Ảnh Sản Phẩm */}
            {searchOpen && cleanQuery && (
              <div className="header-suggestions-dropdown">
                <div className="suggestions-header">
                  <span>Gợi ý sản phẩm ({suggestions.length})</span>
                  <small>Gõ từ khóa để lọc</small>
                </div>

                <div className="suggestions-list">
                  {suggestions.map((p, i) => (
                    <Link
                      key={p.id}
                      to={`/san-pham/${p.slug}`}
                      className="suggestion-item"
                      onClick={() => {
                        setSearchOpen(false);
                        setHeaderQuery('');
                      }}
                    >
                      <div className="suggestion-thumb">
                        <img
                          src={assetUrl(p.imageUrl) || images[i % images.length]}
                          alt={p.name}
                          loading="lazy"
                        />
                      </div>
                      <div className="suggestion-info">
                        <span className="suggestion-cat">{p.categoryName || p.category?.name || 'Sản phẩm'}</span>
                        <span className="suggestion-name">{p.name}</span>
                        <p className="suggestion-desc">
                          {p.composition || p.dosage || 'Giải pháp chăm sóc cây trồng hiệu quả.'}
                        </p>
                      </div>
                    </Link>
                  ))}

                  {!suggestions.length && (
                    <div className="suggestions-empty">
                      Không tìm thấy sản phẩm phù hợp với "<b>{headerQuery}</b>".
                    </div>
                  )}
                </div>

                {suggestions.length > 0 && (
                  <div className="suggestions-footer">
                    <Link
                      to={`/san-pham?search=${encodeURIComponent(headerQuery.trim())}`}
                      className="suggestions-footer-link"
                      onClick={() => {
                        setSearchOpen(false);
                        setHeaderQuery('');
                      }}
                    >
                      Xem tất cả kết quả cho "{headerQuery}" <ArrowRight size={14} />
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          <a className="call" href="tel:02723817556" title="Gọi ngay cho HITAKA">
            <Phone size={17} /> Liên hệ ngay
          </a>
        </div>
      </header>
    </>
  );
}

function Footer() {
  return (
    <footer id="contact">
      <div className="footer-brand">
        <Link className="brand" to="/" title="Trang chủ HITAKA JSC">
          <span className="mark">
            <Leaf size={22} />
          </span>
          <span>
            HITAKA<small>AGRICULTURE SOLUTIONS</small>
          </span>
        </Link>
        <p>
          <b>Công ty Cổ phần HITAKA (HITAKA JSC)</b> là doanh nghiệp hoạt động trong lĩnh vực nông nghiệp, chuyên phân
          phối thuốc bảo vệ thực vật, phân bón và các sản phẩm phục vụ sản xuất nông nghiệp.
        </p>
        <p>
          Đơn vị nhận ủy quyền và phân phối nhiều sản phẩm nông nghiệp, hướng đến việc bảo vệ cây trồng và nâng cao hiệu
          quả sản xuất cho người nông dân.
        </p>
      </div>
      <div>
        <b>Khám phá</b>
        <Link to="/gioi-thieu">Về HITAKA</Link>
        <Link to="/san-pham">Sản phẩm</Link>
        <Link to="/tin-tuc">Tin tức</Link>
      </div>
      <div>
        <b>Thông tin công ty</b>
        <p>MST: 0315114995</p>
        <a href="tel:02723817556">0272.3817.556</a>
        <p>
          Lô MA5-3, KCN Đức Hòa 1,
          <br />
          ấp 5, Xã Mỹ Hạnh,
          <br />
          Tỉnh Tây Ninh, Việt Nam
        </p>
      </div>
    </footer>
  );
}

function ContactRedirect() {
  const navigate = useNavigate();
  useEffect(() => {
    const redirect = () => {
      if (window.location.hash === '#contact') navigate('/lien-he');
    };
    window.addEventListener('hashchange', redirect);
    redirect();
    return () => window.removeEventListener('hashchange', redirect);
  }, [navigate]);
  return null;
}

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ContactRedirect />
      <Header />
      {children}
      <Footer />
    </>
  );
}

function Home() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);

  const loadCategories = () => api.get('/categories').then((c) => setCategories(c.data)).catch(() => undefined);
  const loadArticles = () => api.get('/articles').then((a) => setArticles(a.data)).catch(() => undefined);

  useEffect(() => {
    loadCategories();
    loadArticles();

    const unsubCat = onRealtimeEvent('CategoryChanged', () => loadCategories());
    const unsubArt = onRealtimeEvent('ArticleChanged', () => loadArticles());
    const unsubProd = onRealtimeEvent('ProductChanged', () => loadCategories());

    return () => {
      unsubCat();
      unsubArt();
      unsubProd();
    };
  }, []);

  const latest5Articles = [...articles]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <main>
      <SEO
        title="HITAKA JSC | Giải pháp nông nghiệp toàn diện & bền vững"
        description="HITAKA JSC chuyên phân phối thuốc bảo vệ thực vật, phân bón và vật tư nông nghiệp chất lượng cao, đồng hành cùng nhà nông Việt Nam kiến tạo mùa vàng bội thu."
        keywords="HITAKA, nông nghiệp, thuốc bảo vệ thực vật, phân bón, giải pháp mùa vụ, nhà nông, cây trồng"
        url="/"
        schema={[getOrganizationSchema(), getLocalBusinessSchema(), getWebSiteSchema()]}
      />

      {/* 1. Hero Landing */}
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            <Sprout size={16} /> GIẢI PHÁP CHO MÙA VỤ
          </p>
          <h1>
            Nuôi dưỡng
            <br />
            <em>mùa vàng</em> tương lai
          </h1>
          <p className="lead">
            HITAKA mang đến giải pháp thuốc bảo vệ thực vật, phân bón và vật tư nông nghiệp đáng tin cậy cho từng cánh
            đồng Việt.
          </p>
          <div className="actions">
            <Link className="button primary" to="/san-pham">
              Khám phá sản phẩm <ArrowRight size={17} />
            </Link>
            <Link className="text-link" to="/tin-tuc">
              Góc nông nghiệp <ArrowRight size={16} />
            </Link>
          </div>
        </div>
        <div className="hero-art">
          <div className="hero-card">
            <b>HITAKA</b>
            <span>
              Đồng hành
              <br />
              cùng nhà nông
            </span>
          </div>
        </div>
      </section>

      {/* 2. Product Categories Showcase (Giới thiệu các danh mục sản phẩm) */}
      <section className="home-categories">
        <div className="home-section-head">
          <div>
            <p className="eyebrow">
              <Leaf size={16} /> DANH MỤC SẢN PHẨM
            </p>
            <h2>
              Giải Pháp Canh Tác <em>Cho Từng Mùa Vụ</em>
            </h2>
          </div>
          <Link className="text-link" to="/san-pham">
            Xem tất cả sản phẩm <ArrowRight size={16} />
          </Link>
        </div>

        <div className="home-categories-grid">
          {categories.map((c, i) => (
            <Link key={c.id} to={`/san-pham?category=${c.slug}`} className="category-card" title={`Danh mục ${c.name}`}>
              <div className="category-icon-wrap">
                {i % 3 === 0 ? <ShieldCheck size={26} /> : i % 3 === 1 ? <Sprout size={26} /> : <Sparkles size={26} />}
              </div>
              <h3>{c.name}</h3>
              <p>
                {c.description ||
                  'Sản phẩm chuyên biệt chính hãng HITAKA JSC, giúp bảo vệ cây trồng, tăng sức đề kháng và tối ưu năng suất canh tác.'}
              </p>
              <span className="category-link">
                Khám phá danh mục <ArrowRight size={15} />
              </span>
            </Link>
          ))}
          {!categories.length && (
            <div className="category-card">
              <div className="category-icon-wrap">
                <Leaf size={26} />
              </div>
              <h3>Sản phẩm Nông nghiệp HITAKA</h3>
              <p>Đầy đủ các dòng thuốc bảo vệ thực vật, phân bón NPK và chế phẩm sinh học phục vụ mùa vụ.</p>
              <Link className="category-link" to="/san-pham">
                Xem tất cả sản phẩm <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 3. About Split Section */}
      <section className="home-about-split">
        <div className="home-about-container">
          <div className="home-about-visual">
            <img
              src="/about-home.jpg"
              alt="Công ty Cổ phần HITAKA - Đồng hành cùng nông nghiệp Việt Nam"
              className="home-about-img"
              loading="lazy"
            />
            <div className="home-about-badge-card">
              <b>HITAKA JSC</b>
              <span>
                Đồng hành cùng nhà nông
                <br />
                từ năm 2018
              </span>
            </div>
          </div>

          <div className="home-about-copy">
            <p className="eyebrow">
              <Building2 size={16} /> VỀ CHÚNG TÔI
            </p>
            <h2>
              Cùng nhà nông <em>kiến tạo giá trị</em>
            </h2>
            <p className="home-about-lead">
              Công ty Cổ phần HITAKA chuyên phân phối thuốc bảo vệ thực vật, phân bón và sản phẩm phục vụ sản xuất nông
              nghiệp chất lượng cao.
            </p>
            <p>
              Với sứ mệnh bảo vệ cây trồng và nâng cao năng suất mùa màng, HITAKA luôn sát cánh cùng bà con nông dân và các
              đại lý trên toàn quốc, mang đến giải pháp canh tác an toàn, hiệu quả và bền vững.
            </p>
            <div className="home-about-features">
              <div className="about-feat-item">
                <CheckCircle2 size={18} className="feat-icon" />
                <span>Sản phẩm chính hãng kiểm định nghiêm ngặt</span>
              </div>
              <div className="about-feat-item">
                <CheckCircle2 size={18} className="feat-icon" />
                <span>Kỹ sư nông nghiệp tư vấn tận đồng ruộng</span>
              </div>
              <div className="about-feat-item">
                <CheckCircle2 size={18} className="feat-icon" />
                <span>Hệ thống đại lý và chuỗi phân phối 63 tỉnh thành</span>
              </div>
            </div>
            <div className="home-about-actions">
              <Link className="button primary" to="/gioi-thieu">
                Tìm hiểu về HITAKA <ArrowRight size={16} />
              </Link>
              <Link className="text-link" to="/san-pham">
                Xem sản phẩm <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 5 Featured & Latest News Section (5 tin mới nhất và gần nhất) */}
      {latest5Articles.length > 0 && (
        <section className="home-news">
          <div className="home-section-head">
            <div>
              <p className="eyebrow">
                <Sparkles size={16} /> GÓC NÔNG NGHIỆP &amp; CẨM NANG
              </p>
              <h2>
                Tin Tức Nổi Bật &amp; <em>Kiến Thức Mùa Vụ</em>
              </h2>
            </div>
            <Link className="text-link" to="/tin-tuc">
              Xem tất cả tin tức <ArrowRight size={16} />
            </Link>
          </div>

          <div
            className={`home-news-grid ${
              latest5Articles.length === 2
                ? 'cols-2'
                : latest5Articles.length === 3
                ? 'cols-3'
                : 'cols-multi'
            }`}
          >
            {latest5Articles.map((a, i) => (
              <Link
                key={a.id}
                to={`/tin-tuc/${a.slug}`}
                className="home-news-card"
                title={a.title}
              >
                <div className="home-news-thumb">
                  <img
                    src={assetUrl(a.thumbnail) || images[i % images.length]}
                    alt={a.title}
                    loading="lazy"
                  />
                  <span className="home-news-badge">
                    {a.category?.name || 'Tin nổi bật'}
                  </span>
                </div>
                <div className="home-news-body">
                  <div className="home-news-meta">
                    <Clock3 size={13} />
                    <time dateTime={a.createdAt}>
                      {new Date(a.createdAt).toLocaleDateString('vi-VN')}
                    </time>
                  </div>
                  <h3 className="home-news-title">{a.title}</h3>
                  <p className="home-news-summary">
                    {a.summary || a.content.slice(0, 110) + '...'}
                  </p>
                  <span className="home-news-link">
                    Đọc bài viết <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

/* =========================================================
   TRANG GIỚI THIỆU (ABOUT US)
   Tham chiếu cấu trúc chuẩn mực ACPCO & Thông tin pháp lý HITAKA JSC
   ========================================================= */
function About() {
  const breadcrumbs = [
    { name: 'Trang chủ', url: '/' },
    { name: 'Giới thiệu HITAKA', url: '/gioi-thieu' },
  ];

  return (
    <main className="about-page">
      <SEO
        title="Giới thiệu Công ty Cổ phần HITAKA (HITAKA JSC) | Hồ sơ năng lực & Sứ mệnh"
        description="Tìm hiểu về Công ty Cổ phần HITAKA (HITAKA JSC) - Đơn vị uy tín chuyên phân phối thuốc bảo vệ thực vật, phân bón và giải pháp nông nghiệp chất lượng cao tại Việt Nam từ năm 2018."
        keywords="Giới thiệu HITAKA, Công ty Cổ phần HITAKA, HITAKA JSC, thuốc bảo vệ thực vật, phân bón Tây Ninh, nông nghiệp Việt Nam"
        url="/gioi-thieu"
        schema={[getOrganizationSchema(), getLocalBusinessSchema(), getBreadcrumbSchema(breadcrumbs)]}
      />

      {/* 1. Hero Section */}
      <section className="about-hero">
        <div className="about-hero-inner">
          <span className="about-badge">
            <Sprout size={15} /> VỀ CHÚNG TÔI · HITAKA JSC
          </span>
          <h1 className="about-hero-title">
            Kiến Tạo Mùa Vàng &amp; <em>Đồng Hành Cùng Nhà Nông</em>
          </h1>
          <p className="about-hero-subtitle">
            Doanh nghiệp chuyên phân phối thuốc bảo vệ thực vật, phân bón cao cấp và giải pháp kỹ thuật nông nghiệp bền vững.
          </p>
          <p className="about-hero-desc">
            Công ty Cổ phần HITAKA (HITAKA JSC) tự hào là người bạn đồng hành tin cậy của bà con nông dân và các đại lý trên toàn quốc,
            mang đến những giải pháp chăm sóc cây trồng hiệu quả, an toàn, góp phần nâng cao năng suất và giá trị nông sản Việt.
          </p>

          <div className="about-stats">
            <div className="stat-box">
              <div className="stat-num">2018</div>
              <div className="stat-label">Năm thành lập &amp; phát triển</div>
            </div>
            <div className="stat-box">
              <div className="stat-num">100%</div>
              <div className="stat-label">Sản phẩm chính hãng kiểm định</div>
            </div>
            <div className="stat-box">
              <div className="stat-num">63</div>
              <div className="stat-label">Tỉnh thành kết nối phân phối</div>
            </div>
            <div className="stat-box">
              <div className="stat-num">24/7</div>
              <div className="stat-label">Tư vấn kỹ thuật mùa vụ</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Company Story & Profile */}
      <section className="about-section">
        <div className="about-grid-2col">
          <div className="about-story">
            <p className="eyebrow">
              <Building2 size={16} /> TỔNG QUAN DOANH NGHIỆP
            </p>
            <h2>
              Vững bước tiên phong trong <em>nông nghiệp công nghệ cao</em>
            </h2>
            <p>
              <b>Công ty Cổ phần HITAKA (HITAKA JSC)</b> được thành lập với mục tiêu xây dựng một chuỗi cung ứng vật tư nông nghiệp
              toàn diện, chất lượng cao và an toàn cho môi trường sinh thái tại Việt Nam.
            </p>
            <p>
              Với đội ngũ kỹ sư nông học giàu kinh nghiệm, chúng tôi không ngừng nghiên cứu thực địa, tuyển chọn và phân phối các dòng sản phẩm
              thuốc bảo vệ thực vật (thuốc trừ sâu, trừ bệnh hại, trừ cỏ, diệt côn trùng) cùng các loại phân bón NPK, dinh dưỡng hữu cơ vi sinh
              đạt chuẩn chất lượng nghiêm ngặt.
            </p>
            <p>
              HITAKA luôn cam kết cung ứng kịp thời, tư vấn giải pháp canh tác khoa học và đồng hành sát sao cùng bà con trong từng giai đoạn phát triển của cây trồng.
            </p>
          </div>

          <div className="company-id-card">
            <h3>
              <FileText size={18} /> Thông tin doanh nghiệp
            </h3>
            <div className="company-info-list">
              <div className="info-item">
                <span className="info-label">Tên công ty:</span>
                <span className="info-value">
                  <b>CÔNG TY CỔ PHẦN HITAKA</b>
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Tên quốc tế:</span>
                <span className="info-value">HITAKA JOINT STOCK COMPANY (HITAKA JSC)</span>
              </div>
              <div className="info-item">
                <span className="info-label">Mã số thuế:</span>
                <span className="info-value">
                  <b>0315114995</b>
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Ngày thành lập:</span>
                <span className="info-value">18/06/2018</span>
              </div>
              <div className="info-item">
                <span className="info-label">Trụ sở / Kho:</span>
                <span className="info-value">Lô MA5-3, KCN Đức Hòa 1, ấp 5, Xã Mỹ Hạnh, Tỉnh Tây Ninh / Long An</span>
              </div>
              <div className="info-item">
                <span className="info-label">Hotline:</span>
                <span className="info-value">
                  <a href="tel:02723817556" style={{ color: '#245c45', fontWeight: 700 }}>
                    0272.3817.556
                  </a>
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Email:</span>
                <span className="info-value">info@hitaka.vn</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Vision / Mission / Values */}
        <div className="mvc-container">
          <div className="mvc-card">
            <div className="mvc-icon">
              <Eye size={26} />
            </div>
            <h3 className="mvc-title">Tầm Nhìn (Vision)</h3>
            <p className="mvc-desc">
              Trở thành thương hiệu uy tín hàng đầu tại Việt Nam trong lĩnh vực cung ứng thuốc bảo vệ thực vật, phân bón và
              giải pháp sinh học công nghệ cao, kiến tạo nền nông nghiệp xanh, sạch và bền vững.
            </p>
          </div>

          <div className="mvc-card">
            <div className="mvc-icon">
              <Target size={26} />
            </div>
            <h3 className="mvc-title">Sứ Mệnh (Mission)</h3>
            <p className="mvc-desc">
              Đồng hành cùng nhà nông nâng cao năng suất mùa vụ, bảo vệ mùa màng toàn diện, tối ưu hóa chi phí đầu tư và nâng tầm
              giá trị nông sản Việt trên thị trường trong nước và xuất khẩu.
            </p>
          </div>

          <div className="mvc-card">
            <div className="mvc-icon">
              <Award size={26} />
            </div>
            <h3 className="mvc-title">Giá Trị Cốt Lõi</h3>
            <ul className="mvc-list">
              <li>
                <b>Chất lượng chuẩn mực:</b> Sản phẩm kiểm định khắt khe, hiệu quả thực tế cao.
              </li>
              <li>
                <b>Tận tâm đồng hành:</b> Lấy sự thịnh vượng của nhà nông làm kim chỉ nam.
              </li>
              <li>
                <b>Bền vững sinh thái:</b> Ưu tiên giải pháp an toàn cho đất và con người.
              </li>
              <li>
                <b>Chính trực &amp; Uy tín:</b> Hợp tác minh bạch, trách nhiệm trọn vẹn.
              </li>
            </ul>
          </div>
        </div>

        {/* 4. Core Business Fields */}
        <div className="fields-section">
          <div className="section-head-center">
            <p className="eyebrow">
              <ShieldCheck size={16} /> LĨNH VỰC HOẠT ĐỘNG
            </p>
            <h2>Danh Mục Sản Phẩm &amp; Dịch Vụ Chủ Lực</h2>
            <p>
              HITAKA cung cấp hệ sinh thái vật tư nông nghiệp phong phú, đáp ứng trọn vẹn nhu cầu canh tác của mọi loại cây trồng.
            </p>
          </div>

          <div className="fields-grid">
            <div className="field-card">
              <div className="field-icon">
                <Leaf size={24} />
              </div>
              <h4 className="field-title">Thuốc Bảo Vệ Thực Vật</h4>
              <p className="field-desc">
                Đặc trị sâu đục thân, bọ trĩ, rầy nâu, bệnh đạo ôn, thán thư, nấm khuẩn trên lúa, cây ăn trái và rau màu.
              </p>
            </div>

            <div className="field-card">
              <div className="field-icon">
                <Sparkles size={24} />
              </div>
              <h4 className="field-title">Phân Bón &amp; Dinh Dưỡng</h4>
              <p className="field-desc">
                Phân bón NPK cao cấp, dinh dưỡng trung vi lượng, phân bón lá chuyên dùng kích rễ, dưỡng hoa, lớn trái đẹp màu.
              </p>
            </div>

            <div className="field-card">
              <div className="field-icon">
                <Users size={24} />
              </div>
              <h4 className="field-title">Tư Vấn Kỹ Thuật Mùa Vụ</h4>
              <p className="field-desc">
                Kỹ sư nông nghiệp hướng dẫn giải pháp phòng trừ dịch hại đúng thời điểm, sử dụng thuốc và phân bón an toàn, tiết kiệm.
              </p>
            </div>

            <div className="field-card">
              <div className="field-icon">
                <Truck size={24} />
              </div>
              <h4 className="field-title">Chuỗi Cung Ứng &amp; Kho Bãi</h4>
              <p className="field-desc">
                Mạng lưới phân phối rộng khắp, hệ thống kho bãi bảo quản tiêu chuẩn, giao hàng nhanh chóng đến từng vùng canh tác.
              </p>
            </div>
          </div>
        </div>

        {/* 5. Why Choose Us */}
        <div style={{ marginTop: '50px' }}>
          <div className="section-head-center">
            <p className="eyebrow">
              <CheckCircle2 size={16} /> VÌ SAO CHỌN CHÚNG TÔI
            </p>
            <h2>Cam Kết Chất Lượng Từ HITAKA JSC</h2>
            <p>Chúng tôi luôn nỗ lực không ngừng để mang lại sự hài lòng và hiệu quả cao nhất cho đối tác &amp; nhà nông.</p>
          </div>

          <div className="why-choose-grid">
            <div className="why-item">
              <div className="why-circle">
                <ShieldCheck size={28} />
              </div>
              <h4>Nguồn Gốc Minh Bạch</h4>
              <p>Đầy đủ giấy phép, kiểm định chất lượng và nguồn gốc xuất xứ rõ ràng.</p>
            </div>

            <div className="why-item">
              <div className="why-circle">
                <Zap size={28} />
              </div>
              <h4>Hiệu Quả Vượt Trội</h4>
              <p>Được thử nghiệm và chứng minh hiệu lực cao trên các vùng đồng ruộng thực tế.</p>
            </div>

            <div className="why-item">
              <div className="why-circle">
                <Compass size={28} />
              </div>
              <h4>Giá Thành Hợp Lý</h4>
              <p>Chính sách đại lý cạnh tranh, bình ổn giá và hỗ trợ bán hàng tối đa.</p>
            </div>

            <div className="why-item">
              <div className="why-circle">
                <Sprout size={28} />
              </div>
              <h4>Đồng Hành Tận Vườn</h4>
              <p>Đội ngũ kỹ thuật hỗ trợ trực tiếp, giải đáp thắc mắc của bà con kịp thời.</p>
            </div>
          </div>
        </div>

        {/* 6. Distribution Network Anchor */}
        <div id="network" style={{ paddingTop: '40px' }}>
          <div className="about-cta-banner">
            <div className="about-cta-content">
              <h3>Hợp Tác Kinh Doanh &amp; Mở Rộng Hệ Thống Đại Lý</h3>
              <p>
                HITAKA JSC luôn chào đón các nhà phân phối, đại lý vật tư nông nghiệp trên toàn quốc cùng hợp tác,
                phát triển mạng lưới cung ứng và mang lại giá trị bền vững cho nhà nông Việt Nam.
              </p>
            </div>
            <div className="about-cta-actions">
              <a className="button lime" href="tel:02723817556">
                <Phone size={16} /> Hotline: 0272.3817.556
              </a>
              <Link className="button outline-white" to="/lien-he">
                Gửi Yêu Cầu Hợp Tác <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function Pagination({ page, total }: { page: number; total: number }) {
  if (total < 2) return null;
  return (
    <div className="pagination" aria-label="Phân trang danh sách">
      {Array.from({ length: total }, (_, i) => (
        <Link className={page === i + 1 ? 'current' : ''} key={i} to={`?page=${i + 1}`}>
          {i + 1}
        </Link>
      ))}
    </div>
  );
}

function Products() {
  const [items, setItems] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [params] = useSearchParams();
  const searchParam = params.get('search') || '';
  const [searchQuery, setSearchQuery] = useState(searchParam);
  const category = params.get('category');
  const page = Number(params.get('page') || 1);
  const size = 8;

  useEffect(() => {
    setSearchQuery(params.get('search') || '');
  }, [params]);

  const loadData = () => {
    Promise.all([api.get('/products'), api.get('/categories')])
      .then(([p, c]) => {
        setItems(p.data);
        setCategories(c.data);
      })
      .catch(() => undefined);
  };

  useEffect(() => {
    loadData();

    const unsubProd = onRealtimeEvent('ProductChanged', () => loadData());
    const unsubCat = onRealtimeEvent('CategoryChanged', () => loadData());

    return () => {
      unsubProd();
      unsubCat();
    };
  }, []);

  const activeCategory = categories.find((c) => c.slug === category);

  // Filter based on both category and search query
  const query = searchQuery.trim().toLowerCase();
  const filtered = items.filter((p) => {
    const matchCat = category ? (p.category?.slug || '') === category : true;
    const matchSearch =
      !query ||
      p.name.toLowerCase().includes(query) ||
      (p.composition || '').toLowerCase().includes(query) ||
      (p.dosage || '').toLowerCase().includes(query) ||
      (p.categoryName || p.category?.name || '').toLowerCase().includes(query);
    return matchCat && matchSearch;
  });

  const shown = filtered.slice((page - 1) * size, page * size);

  const pageTitle = activeCategory
    ? `${activeCategory.name} - Danh mục sản phẩm | HITAKA JSC`
    : 'Danh mục sản phẩm nông nghiệp | HITAKA JSC';
  const pageDescription =
    activeCategory?.description ||
    'Khám phá danh mục thuốc bảo vệ thực vật, phân bón chất lượng cao được HITAKA JSC phân phối chính hãng phục vụ mùa vụ.';

  const breadcrumbs = [
    { name: 'Trang chủ', url: '/' },
    { name: 'Sản phẩm', url: '/san-pham' },
    ...(activeCategory ? [{ name: activeCategory.name, url: `/san-pham?category=${activeCategory.slug}` }] : []),
  ];

  return (
    <main className="catalog">
      <SEO
        title={pageTitle}
        description={pageDescription}
        url={category ? `/san-pham?category=${category}` : '/san-pham'}
        schema={[getBreadcrumbSchema(breadcrumbs)]}
      />
      <div className="catalog-hero">
        <p className="eyebrow">DANH MỤC SẢN PHẨM</p>
        <h1>
          {activeCategory ? (
            <>
              {activeCategory.name} &middot; <em>Chính hãng HITAKA</em>
            </>
          ) : (
            <>
              Giải pháp cho <em>từng mùa vụ</em>
            </>
          )}
        </h1>
        <p>{pageDescription}</p>
      </div>

      <div className="catalog-layout">
        <aside className="catalog-sidebar">
          <b>DANH MỤC</b>
          <Link className={!category ? 'active-filter' : ''} to="/san-pham">
            Tất cả sản phẩm
          </Link>
          {categories.map((c) => (
            <Link className={category === c.slug ? 'active-filter' : ''} key={c.id} to={`/san-pham?category=${c.slug}`}>
              {c.name}
            </Link>
          ))}
        </aside>

        <section className="catalog-results">
          {/* Thanh Search Box Sản Phẩm */}
          <div className="catalog-toolbar">
            <div className="search-box">
              <Search size={18} className="search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm sản phẩm, thành phần, hoạt chất..."
                aria-label="Tìm kiếm sản phẩm"
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery('')} aria-label="Xóa tìm kiếm">
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="result-head">
              <span>
                <b>{filtered.length}</b> sản phẩm {searchQuery ? `cho từ khóa "${searchQuery}"` : ''}
              </span>
              <span>
                Trang {page} / {Math.max(1, Math.ceil(filtered.length / size))}
              </span>
            </div>
          </div>

          <div className="product-grid">
            {shown.map((p, i) => (
              <article key={p.id} className="product-card-wrap">
                <Link className="product" to={`/san-pham/${p.slug}`} title={`Xem chi tiết ${p.name}`}>
                  <div className="product-thumb">
                    <img
                      src={assetUrl(p.imageUrl) || images[i % images.length]}
                      alt={`Sản phẩm ${p.name} - HITAKA JSC`}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="product-body">
                    <span className="product-category">{p.categoryName || p.category?.name || 'Sản phẩm HITAKA'}</span>
                    <h3 className="product-title">{p.name}</h3>
                    <p className="product-desc">{p.composition || p.dosage || 'Giải pháp chăm sóc cây trồng hiệu quả.'}</p>
                    <div className="product-footer">
                      <span className="product-link">
                        Xem chi tiết <ArrowRight size={15} />
                      </span>
                    </div>
                  </div>
                </Link>
              </article>
            ))}
          </div>

          {!shown.length && (
            <p className="empty-state">
              {searchQuery ? `Không tìm thấy sản phẩm nào phù hợp với "${searchQuery}".` : 'Chưa có sản phẩm trong danh mục này.'}
            </p>
          )}
          <Pagination page={page} total={Math.ceil(filtered.length / size)} />
        </section>
      </div>
    </main>
  );
}

function ProductDetail() {
  const { slug } = useParams();
  const [item, setItem] = useState<Product | null>(null);

  const loadProduct = () => {
    api
      .get(`/products/${slug}`)
      .then((r) => setItem(r.data))
      .catch(() => setItem(null));
  };

  useEffect(() => {
    loadProduct();

    const unsubProd = onRealtimeEvent('ProductChanged', (data: any) => {
      if (data.slug === slug || data.action === 'updated' || data.action === 'deleted') {
        loadProduct();
      }
    });

    return () => {
      unsubProd();
    };
  }, [slug]);

  if (!item) {
    return (
      <main className="detail">
        <SEO title="Không tìm thấy sản phẩm | HITAKA JSC" noindex={true} />
        <p>Không tìm thấy sản phẩm.</p>
      </main>
    );
  }

  const detailTitle = `${item.name} - Giải pháp bảo vệ cây trồng | HITAKA JSC`;
  const detailDesc = `${item.name}. ${item.composition ? `Thành phần: ${item.composition}.` : ''} ${item.dosage ? `Liều dùng: ${item.dosage}.` : ''} Phân phối bởi HITAKA JSC.`;
  const productImg = assetUrl(item.imageUrl) || images[0];

  const breadcrumbs = [
    { name: 'Trang chủ', url: '/' },
    { name: 'Sản phẩm', url: '/san-pham' },
    { name: item.name, url: `/san-pham/${item.slug}` },
  ];

  const schemas = [
    getProductSchema({
      name: item.name,
      description: detailDesc,
      imageUrl: item.imageUrl,
      categoryName: item.categoryName || item.category?.name,
      url: `/san-pham/${item.slug}`,
    }),
    getBreadcrumbSchema(breadcrumbs),
  ];

  return (
    <main className="detail">
      <SEO
        title={detailTitle}
        description={detailDesc}
        image={productImg}
        type="product"
        url={`/san-pham/${item.slug}`}
        schema={schemas}
      />
      <Link className="back-link" to="/san-pham">
        <ArrowLeft size={16} /> Quay lại danh mục sản phẩm
      </Link>
      <div className="detail-grid">
        <img
          src={productImg}
          alt={`Chi tiết sản phẩm ${item.name}`}
          loading="eager"
          decoding="async"
        />
        <div>
          <p className="eyebrow">{item.categoryName || item.category?.name || 'SẢN PHẨM HITAKA'}</p>
          <h1>{item.name}</h1>
          <p className="detail-lead">{item.composition}</p>
          <dl>
            <dt>Liều dùng</dt>
            <dd>{item.dosage || 'Vui lòng liên hệ để được tư vấn.'}</dd>
            <dt>Hướng dẫn sử dụng</dt>
            <dd>{item.usageInstructions || 'Sử dụng theo hướng dẫn trên nhãn sản phẩm.'}</dd>
          </dl>
          <a className="button primary" href="tel:02723817556">
            Tư vấn sản phẩm <Phone size={16} />
          </a>
        </div>
      </div>
    </main>
  );
}

function News() {
  const [items, setItems] = useState<Article[]>([]);
  const [categories, setCategories] = useState<ArticleCategory[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [params] = useSearchParams();
  const category = Number(params.get('category') || 0);
  const page = Number(params.get('page') || 1);
  const size = 6;

  const loadData = () => {
    Promise.all([api.get('/articles'), api.get('/article-categories')])
      .then(([a, c]) => {
        setItems(a.data);
        setCategories(c.data);
      })
      .catch(() => undefined);
  };

  useEffect(() => {
    loadData();

    const unsubArt = onRealtimeEvent('ArticleChanged', () => loadData());
    const unsubCat = onRealtimeEvent('ArticleCategoryChanged', () => loadData());

    return () => {
      unsubArt();
      unsubCat();
    };
  }, []);

  const activeCategory = categories.find((c) => c.id === category);

  // Filter based on both category and search query
  const query = searchQuery.trim().toLowerCase();
  const filtered = items.filter((a) => {
    const matchCat = category ? a.categoryId === category : true;
    const matchSearch =
      !query ||
      a.title.toLowerCase().includes(query) ||
      (a.summary || '').toLowerCase().includes(query) ||
      (a.content || '').toLowerCase().includes(query);
    return matchCat && matchSearch;
  });

  const shown = filtered.slice((page - 1) * size, page * size);

  const pageTitle = activeCategory
    ? `${activeCategory.name} - Góc Nông Nghiệp | HITAKA JSC`
    : 'Tin tức & Kiến thức Nông nghiệp Mùa vụ | HITAKA JSC';
  const pageDesc =
    'Cập nhật tin tức thị trường nông sản, kỹ thuật canh tác, phòng ngừa sâu bệnh và các hoạt động của Công ty Cổ phần HITAKA.';

  const breadcrumbs = [
    { name: 'Trang chủ', url: '/' },
    { name: 'Tin tức', url: '/tin-tuc' },
    ...(activeCategory ? [{ name: activeCategory.name, url: `/tin-tuc?category=${activeCategory.id}` }] : []),
  ];

  return (
    <main className="catalog news-catalog">
      <SEO
        title={pageTitle}
        description={pageDesc}
        url={category ? `/tin-tuc?category=${category}` : '/tin-tuc'}
        schema={[getBreadcrumbSchema(breadcrumbs)]}
      />
      <div className="catalog-hero">
        <p className="eyebrow">GÓC NÔNG NGHIỆP</p>
        <h1>
          {activeCategory ? (
            <>
              {activeCategory.name} &middot; <em>Cẩm nang mùa vụ</em>
            </>
          ) : (
            <>
              Tin tức &amp; <em>kiến thức mùa vụ</em>
            </>
          )}
        </h1>
        <p>{pageDesc}</p>
      </div>

      {/* Toolbar: Danh mục tabs + Thanh Search tin tức */}
      <div className="news-toolbar">
        <div className="news-tabs">
          <Link className={!category ? 'active-filter' : ''} to="/tin-tuc">
            Tất cả
          </Link>
          {categories.map((c) => (
            <Link className={category === c.id ? 'active-filter' : ''} key={c.id} to={`/tin-tuc?category=${c.id}`}>
              {c.name}
            </Link>
          ))}
        </div>

        <div className="search-box news-search">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm bài viết, kỹ thuật canh tác..."
            aria-label="Tìm kiếm tin tức"
          />
          {searchQuery && (
            <button type="button" onClick={() => setSearchQuery('')} aria-label="Xóa tìm kiếm">
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="news-list">
        {shown.map((a, i) => (
          <article key={a.id}>
            <Link className="news-item" to={`/tin-tuc/${a.slug}`} title={a.title}>
              <div
                className={`news-image n${(i % 3) + 1}`}
                style={a.thumbnail ? { backgroundImage: `url(${assetUrl(a.thumbnail)})` } : undefined}
                role="img"
                aria-label={a.title}
              ></div>
              <div>
                <small>
                  {a.category?.name || categories.find((c) => c.id === a.categoryId)?.name || 'TIN TỨC'} ·{' '}
                  <time dateTime={a.createdAt}>{new Date(a.createdAt).toLocaleDateString('vi-VN')}</time>
                </small>
                <h2>{a.title}</h2>
                <p>{a.summary}</p>
                <b>
                  Đọc bài viết <ArrowRight size={15} />
                </b>
              </div>
            </Link>
          </article>
        ))}
      </div>
      {!shown.length && (
        <p className="empty-state">
          {searchQuery ? `Không tìm thấy bài viết nào phù hợp với "${searchQuery}".` : 'Chưa có bài viết trong danh mục này.'}
        </p>
      )}
      <Pagination page={page} total={Math.ceil(filtered.length / size)} />
    </main>
  );
}

function NewsDetail() {
  const { slug } = useParams();
  const [item, setItem] = useState<Article | null>(null);

  const loadArticle = () => {
    api
      .get(`/articles/by-slug/${slug}`)
      .then((r) => setItem(r.data))
      .catch(() => setItem(null));
  };

  useEffect(() => {
    loadArticle();

    const unsubArt = onRealtimeEvent('ArticleChanged', (data: any) => {
      if (data.slug === slug || data.action === 'updated' || data.action === 'deleted') {
        loadArticle();
      }
    });

    return () => {
      unsubArt();
    };
  }, [slug]);

  if (!item) {
    return (
      <main className="detail">
        <SEO title="Không tìm thấy bài viết | HITAKA JSC" noindex={true} />
        <p>Không tìm thấy bài viết.</p>
      </main>
    );
  }

  const detailTitle = `${item.title} | HITAKA JSC`;
  const detailDesc = item.summary || item.title;
  const articleImg = item.thumbnail ? assetUrl(item.thumbnail) : undefined;

  const breadcrumbs = [
    { name: 'Trang chủ', url: '/' },
    { name: 'Tin tức', url: '/tin-tuc' },
    { name: item.title, url: `/tin-tuc/${item.slug}` },
  ];

  const schemas = [
    getArticleSchema({
      title: item.title,
      summary: item.summary,
      content: item.content,
      imageUrl: articleImg,
      publishedAt: item.createdAt,
      categoryName: item.category?.name,
      url: `/tin-tuc/${item.slug}`,
    }),
    getBreadcrumbSchema(breadcrumbs),
  ];

  return (
    <article className="detail article-detail">
      <SEO
        title={detailTitle}
        description={detailDesc}
        image={articleImg}
        type="article"
        url={`/tin-tuc/${item.slug}`}
        schema={schemas}
      />
      <Link className="back-link" to="/tin-tuc">
        <ArrowLeft size={16} /> Quay lại tin tức
      </Link>
      <header>
        <p className="eyebrow">
          {item.category?.name || 'TIN TỨC'} ·{' '}
          <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString('vi-VN')}</time>
        </p>
        <h1>{item.title}</h1>
      </header>
      {item.thumbnail && (
        <img
          className="article-detail-image"
          src={assetUrl(item.thumbnail)}
          alt={item.title}
          loading="eager"
          decoding="async"
        />
      )}
      {item.summary && <p className="article-summary">{item.summary}</p>}
      <div className="article-content">
        {item.content.split('\n').map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>
    </article>
  );
}

function Contact() {
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/contact', form);
      setSent(true);
      setForm({ fullName: '', phone: '', email: '', subject: '', message: '' });
    } catch (error: any) {
      setError(error.response?.data || 'Không thể gửi thông tin. Vui lòng thử lại.');
    }
  };

  const breadcrumbs = [
    { name: 'Trang chủ', url: '/' },
    { name: 'Liên hệ', url: '/lien-he' },
  ];

  return (
    <main className="contact-page">
      <SEO
        title="Liên hệ & Thông tin Công ty | HITAKA JSC"
        description="Liên hệ Công ty Cổ phần HITAKA (HITAKA JSC) - Hotline: 0272.3817.556, Email: info@hitaka.vn. Địa chỉ: KCN Đức Hòa 1, Xã Mỹ Hạnh, Tỉnh Tây Ninh."
        keywords="liên hệ HITAKA, đại lý HITAKA, tư vấn nông nghiệp, KCN Đức Hòa 1"
        url="/lien-he"
        schema={[getLocalBusinessSchema(), getBreadcrumbSchema(breadcrumbs)]}
      />
      <div className="contact-intro">
        <p className="eyebrow">LIÊN HỆ HITAKA</p>
        <h1>
          Chúng tôi luôn
          <br />
          <em>ở đây để lắng nghe</em>
        </h1>
        <p>Hãy để lại thông tin, đội ngũ HITAKA sẽ tư vấn giải pháp phù hợp cho mùa vụ của bạn.</p>
      </div>
      <div className="contact-grid">
        <section className="contact-info">
          <h2>
            <Leaf size={18} /> Thông tin liên hệ
          </h2>
          <div className="contact-row">
            <Phone />
            <div>
              <b>Hotline</b>
              <a href="tel:02723817556">0272.3817.556</a>
              <small>Hỗ trợ tư vấn sản phẩm</small>
            </div>
          </div>
          <div className="contact-row">
            <Mail />
            <div>
              <b>Email</b>
              <a href="mailto:info@hitaka.vn">info@hitaka.vn</a>
              <small>Phản hồi trong 24 giờ</small>
            </div>
          </div>
          <div className="contact-row">
            <MapPin />
            <div>
              <b>Địa chỉ</b>
              <span>
                Lô MA5-3, KCN Đức Hòa 1, ấp 5,
                <br />
                Xã Mỹ Hạnh, Tỉnh Tây Ninh
              </span>
            </div>
          </div>
          <div className="contact-row">
            <Clock3 />
            <div>
              <b>Giờ làm việc</b>
              <span>Thứ 2 - Thứ 6 · 8:00 AM - 5:00 PM</span>
            </div>
          </div>
        </section>
        <section className="contact-form">
          <h2>
            <Leaf size={18} /> Gửi liên hệ cho chúng tôi
          </h2>
          {sent ? (
            <div className="success">
              <Send size={28} />
              <h3>Đã nhận thông tin</h3>
              <p>Cảm ơn bạn. HITAKA sẽ liên hệ trong thời gian sớm nhất.</p>
              <button className="button primary" onClick={() => setSent(false)}>
                Gửi yêu cầu khác
              </button>
            </div>
          ) : (
            <form onSubmit={submit}>
              <label>
                Họ và tên *
                <input
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Nhập họ và tên của bạn"
                  required
                />
              </label>
              <div className="form-row">
                <label>
                  Số điện thoại *
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="Nhập số điện thoại"
                    required
                  />
                </label>
                <label>
                  Email
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="Nhập email của bạn"
                  />
                </label>
              </div>
              <label>
                Chủ đề *
                <select
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  required
                >
                  <option value="">Chọn chủ đề</option>
                  <option>Tư vấn sản phẩm</option>
                  <option>Hợp tác kinh doanh/Đại lý</option>
                  <option>Góp ý, khiếu nại</option>
                  <option>Khác</option>
                </select>
              </label>
              <label>
                Nội dung *
                <textarea
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Nhập nội dung bạn muốn gửi"
                  required
                />
              </label>
              {error && <p className="form-error">{error}</p>}
              <button className="button primary" type="submit">
                Gửi thông tin <Send size={16} />
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/gioi-thieu" element={<About />} />
        <Route path="/ve-hitaka" element={<About />} />
        <Route path="/san-pham" element={<Products />} />
        <Route path="/san-pham/:slug" element={<ProductDetail />} />
        <Route path="/tin-tuc" element={<News />} />
        <Route path="/tin-tuc/:slug" element={<NewsDetail />} />
        <Route path="/lien-he" element={<Contact />} />
      </Routes>
    </Layout>
  );
}

export default App;
