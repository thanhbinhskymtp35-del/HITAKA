import { FormEvent, useEffect, useState } from 'react';
import {
  Bell,
  Box,
  CheckCircle2,
  FileImage,
  FileText,
  FolderTree,
  Mail,
  Menu,
  MessageSquare,
  Phone,
  Plus,
  Radio,
  Trash2,
  X,
} from 'lucide-react';
import axios from 'axios';
import { startSignalR, onRealtimeEvent } from './services/realtime';
import './crud.css';
import './admin-overrides.css';
import './contacts-overrides.css';

type Category = { id: number; name: string; slug: string };
type Product = { id: number; name: string; categoryName: string; isActive: boolean };
type ArticleCategory = { id: number; name: string; slug: string };
type Article = { id: number; title: string; categoryId: number; author: string };
type Contact = {
  id: number;
  fullName: string;
  phone: string;
  email?: string;
  subject?: string;
  message: string;
  status: string;
  createdAt: string;
};

type Toast = {
  id: string;
  title: string;
  message: string;
  type?: 'contact' | 'product' | 'article' | 'info';
};

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const emptyProduct = { name: '', composition: '', dosage: '', categoryId: 0, isActive: true };
const emptyArticle = { title: '', summary: '', content: '', categoryId: 0, author: 'HITAKA JSC' };

function App() {
  const [menu, setMenu] = useState(false);
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [articleCategories, setArticleCategories] = useState<ArticleCategory[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [product, setProduct] = useState(emptyProduct);
  const [article, setArticle] = useState(emptyArticle);
  const [productImage, setProductImage] = useState<File>();
  const [articleImage, setArticleImage] = useState<File>();
  const [message, setMessage] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [newContactCount, setNewContactCount] = useState(0);

  const addToast = (toast: Omit<Toast, 'id'>) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 6000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const loadProducts = () => api.get('/manage/products').then((r) => setProducts(r.data)).catch(() => undefined);
  const loadCategories = () => api.get('/categories').then((r) => setCategories(r.data)).catch(() => undefined);
  const loadArticles = () => api.get('/articles').then((r) => setArticles(r.data)).catch(() => undefined);
  const loadArticleCategories = () => api.get('/article-categories').then((r) => setArticleCategories(r.data)).catch(() => undefined);
  const loadContacts = () =>
    api.get('/contact').then((r) => {
      setContacts(r.data);
      const newOnes = r.data.filter((c: Contact) => c.status === 'New').length;
      setNewContactCount(newOnes);
    }).catch(() => undefined);

  const loadAll = () => {
    Promise.all([
      api.get('/manage/products'),
      api.get('/categories'),
      api.get('/articles'),
      api.get('/article-categories'),
      api.get('/contact'),
    ])
      .then(([p, c, a, ac, ct]) => {
        setProducts(p.data);
        setCategories(c.data);
        setArticles(a.data);
        setArticleCategories(ac.data);
        setContacts(ct.data);
        const newOnes = ct.data.filter((item: Contact) => item.status === 'New').length;
        setNewContactCount(newOnes);
      })
      .catch(() => setMessage('Không thể tải dữ liệu. Hãy kiểm tra API đang chạy.'));
  };

  useEffect(() => {
    loadAll();

    // ── Khởi động kết nối SignalR Realtime ──
    startSignalR();

    const unsubContact = onRealtimeEvent('ContactReceived', (newContact: Contact) => {
      setContacts((prev) => [newContact, ...prev.filter((c) => c.id !== newContact.id)]);
      setNewContactCount((prev) => prev + 1);
      addToast({
        title: '🔔 Khách hàng gửi liên hệ mới!',
        message: `${newContact.fullName} (${newContact.phone}) - Chủ đề: ${newContact.subject || 'Tư vấn'}`,
        type: 'contact',
      });
    });

    const unsubContactStatus = onRealtimeEvent('ContactStatusChanged', () => {
      loadContacts();
    });

    const unsubProduct = onRealtimeEvent('ProductChanged', (data: any) => {
      loadProducts();
      addToast({
        title: '📦 Dữ liệu sản phẩm vừa cập nhật',
        message: `Sản phẩm "${data.name || ''}" (${data.action})`,
        type: 'product',
      });
    });

    const unsubCategory = onRealtimeEvent('CategoryChanged', () => {
      loadCategories();
    });

    const unsubArticle = onRealtimeEvent('ArticleChanged', (data: any) => {
      loadArticles();
      addToast({
        title: '📰 Tin tức vừa được cập nhật',
        message: `Bài viết "${data.title || ''}" (${data.action})`,
        type: 'article',
      });
    });

    const unsubArticleCat = onRealtimeEvent('ArticleCategoryChanged', () => {
      loadArticleCategories();
    });

    return () => {
      unsubContact();
      unsubContactStatus();
      unsubProduct();
      unsubCategory();
      unsubArticle();
      unsubArticleCat();
    };
  }, []);

  const saveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!product.categoryId) return setMessage('Vui lòng chọn danh mục sản phẩm.');
    const data = new FormData();
    Object.entries(product).forEach(([k, v]) => data.append(k, String(v)));
    if (productImage) data.append('image', productImage);
    try {
      await api.post('/manage/products', data);
      setProduct(emptyProduct);
      setProductImage(undefined);
      setMessage(`Đã lưu sản phẩm. Slug tự sinh: ${slugify(product.name)}`);
      loadProducts();
    } catch (error: any) {
      setMessage(error.response?.data || 'Không thể lưu sản phẩm.');
    }
  };

  const saveArticle = async (e: FormEvent) => {
    e.preventDefault();
    if (!article.categoryId) return setMessage('Vui lòng chọn danh mục tin tức.');
    const data = new FormData();
    Object.entries(article).forEach(([k, v]) => data.append(k, String(v)));
    if (articleImage) data.append('thumbnail', articleImage);
    try {
      await api.post('/articles', data);
      setArticle(emptyArticle);
      setArticleImage(undefined);
      setMessage(`Đã đăng bài. Slug tự sinh: ${slugify(article.title)}`);
      loadArticles();
    } catch (error: any) {
      setMessage(error.response?.data || 'Không thể đăng bài.');
    }
  };

  const remove = async (url: string) => {
    if (confirm('Bạn có chắc muốn xóa bản ghi này?')) {
      await api.delete(url);
      loadAll();
    }
  };

  return (
    <div className="admin">
      {/* Toast Notifications Container */}
      <div className="admin-toast-container">
        {toasts.map((t) => (
          <div key={t.id} className={`admin-toast ${t.type || 'info'}`}>
            <div className="admin-toast-icon">
              {t.type === 'contact' ? <Bell size={20} /> : <CheckCircle2 size={20} />}
            </div>
            <div className="admin-toast-content">
              <b>{t.title}</b>
              <p>{t.message}</p>
            </div>
            <button className="admin-toast-close" onClick={() => removeToast(t.id)}>
              &times;
            </button>
          </div>
        ))}
      </div>

      <aside className={menu ? 'open' : ''}>
        <div className="admin-logo">
          <span>H</span>
          <div>
            HITAKA<small>ADMIN CONSOLE</small>
          </div>
        </div>
        <p className="label">QUẢN TRỊ NỘI DUNG</p>
        <NavGroup title="NỘI DUNG">
          <Nav active={tab === 'products'} icon={<Box />} text="Sản phẩm" onClick={() => setTab('products')} />
          <Nav active={tab === 'articles'} icon={<FileText />} text="Bài viết" onClick={() => setTab('articles')} />
          <Nav
            active={tab === 'contacts'}
            icon={<MessageSquare />}
            text="Phản hồi liên hệ"
            count={newContactCount > 0 ? newContactCount : undefined}
            onClick={() => setTab('contacts')}
          />
        </NavGroup>
        <NavGroup title="PHÂN LOẠI">
          <Nav
            active={tab === 'categories'}
            icon={<FolderTree />}
            text="Danh mục sản phẩm"
            onClick={() => setTab('categories')}
          />
          <Nav
            active={tab === 'articleCategories'}
            icon={<FolderTree />}
            text="Danh mục tin tức"
            onClick={() => setTab('articleCategories')}
          />
        </NavGroup>
        <NavGroup title="TÀI NGUYÊN">
          <div className="nav-info">
            <FileImage size={16} /> Ảnh được lưu trên máy chủ
          </div>
        </NavGroup>
      </aside>

      <div className="content">
        <header>
          <button className="menu" onClick={() => setMenu(!menu)} aria-label="Mở menu">
            {menu ? <X /> : <Menu />}
          </button>
          <div>
            <h1>HITAKA Admin Console</h1>
            <p>Quản lý nội dung website doanh nghiệp</p>
          </div>
          <div className="realtime-indicator" title="Kết nối trực tiếp qua ASP.NET Core SignalR">
            <span className="realtime-pulse"></span>
            <span>Realtime Live Sync</span>
          </div>
        </header>

        <main>
          <div className="page-title">
            <h2>
              {tab === 'products'
                ? 'Sản phẩm'
                : tab === 'articles'
                ? 'Bài viết'
                : tab === 'contacts'
                ? 'Phản hồi liên hệ'
                : tab === 'categories'
                ? 'Danh mục sản phẩm'
                : 'Danh mục tin tức'}
            </h2>
          </div>

          {message && (
            <div className="notice">
              {message}
              <button onClick={() => setMessage('')}>&times;</button>
            </div>
          )}

          {tab === 'products' && (
            <ProductPanel
              product={product}
              setProduct={setProduct}
              categories={categories}
              image={productImage}
              setImage={setProductImage}
              onSubmit={saveProduct}
              products={products}
              remove={remove}
            />
          )}

          {tab === 'articles' && (
            <ArticlePanel
              article={article}
              setArticle={setArticle}
              categories={articleCategories}
              image={articleImage}
              setImage={setArticleImage}
              onSubmit={saveArticle}
              articles={articles}
              remove={remove}
            />
          )}

          {tab === 'contacts' && <ContactPanel contacts={contacts} remove={remove} reload={loadContacts} />}

          {(tab === 'categories' || tab === 'articleCategories') && (
            <CategoryPanel
              type={tab}
              categories={tab === 'categories' ? categories : articleCategories}
              reload={tab === 'categories' ? loadCategories : loadArticleCategories}
              remove={remove}
            />
          )}
        </main>
      </div>
    </div>
  );
}

function NavGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="nav-group">
      <b>{title}</b>
      {children}
    </div>
  );
}

function Nav({
  active,
  icon,
  text,
  count,
  onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  text: string;
  count?: number;
  onClick: () => void;
}) {
  return (
    <button className={active ? 'selected' : ''} onClick={onClick}>
      {icon}
      <span className="nav-text">{text}</span>
      {count !== undefined && count > 0 && <span className="badge-count">{count}</span>}
    </button>
  );
}

function ProductPanel({ product, setProduct, categories, image, setImage, onSubmit, products, remove }: any) {
  return (
    <>
      <form className="crud-form" onSubmit={onSubmit}>
        <h3>Thêm sản phẩm</h3>
        <input
          placeholder="Tên sản phẩm *"
          value={product.name}
          onChange={(e) => setProduct({ ...product, name: e.target.value })}
          required
        />
        <select
          value={product.categoryId}
          onChange={(e) => setProduct({ ...product, categoryId: +e.target.value })}
          required
        >
          <option value={0}>Chọn danh mục sản phẩm *</option>
          {categories.map((c: Category) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          placeholder="Hoạt chất / thành phần"
          value={product.composition}
          onChange={(e) => setProduct({ ...product, composition: e.target.value })}
        />
        <input
          placeholder="Liều dùng"
          value={product.dosage}
          onChange={(e) => setProduct({ ...product, dosage: e.target.value })}
        />
        <FilePicker name={image?.name} label="Chọn ảnh sản phẩm" setImage={setImage} />
        <small className="slug-hint">
          Slug tự sinh: {product.name ? slugify(product.name) : 'nhập tên sản phẩm'}
        </small>
        <button className="primary" type="submit">
          <Plus size={16} /> Thêm sản phẩm
        </button>
      </form>
      <Table
        headers={['Tên sản phẩm', 'Danh mục', 'Trạng thái', 'Thao tác']}
        rows={products.map((p: Product) => (
          <>
            <td>
              <b>{p.name}</b>
            </td>
            <td>{p.categoryName}</td>
            <td>{p.isActive ? 'Đang bán' : 'Ẩn'}</td>
            <td>
              <button onClick={() => remove(`/manage/products/${p.id}`)} title="Xóa sản phẩm">
                <Trash2 size={14} />
              </button>
            </td>
          </>
        ))}
      />
    </>
  );
}

function ArticlePanel({ article, setArticle, categories, image, setImage, onSubmit, articles, remove }: any) {
  return (
    <>
      <form className="crud-form" onSubmit={onSubmit}>
        <h3>Đăng bài viết</h3>
        <input
          placeholder="Tiêu đề *"
          value={article.title}
          onChange={(e) => setArticle({ ...article, title: e.target.value })}
          required
        />
        <select
          value={article.categoryId}
          onChange={(e) => setArticle({ ...article, categoryId: +e.target.value })}
          required
        >
          <option value={0}>Chọn danh mục tin tức *</option>
          {categories.map((c: ArticleCategory) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          placeholder="Tóm tắt"
          value={article.summary}
          onChange={(e) => setArticle({ ...article, summary: e.target.value })}
        />
        <textarea
          placeholder="Nội dung bài viết *"
          value={article.content}
          onChange={(e) => setArticle({ ...article, content: e.target.value })}
          required
        />
        <FilePicker name={image?.name} label="Chọn ảnh đại diện bài viết" setImage={setImage} />
        <small className="slug-hint">
          Slug tự sinh: {article.title ? slugify(article.title) : 'nhập tiêu đề bài viết'}
        </small>
        <button className="primary" type="submit">
          <Plus size={16} /> Đăng bài viết
        </button>
      </form>
      <Table
        headers={['Tiêu đề', 'Danh mục', 'Tác giả', 'Thao tác']}
        rows={articles.map((a: Article) => (
          <>
            <td>
              <b>{a.title}</b>
            </td>
            <td>{categories.find((c: ArticleCategory) => c.id === a.categoryId)?.name || 'Chưa phân loại'}</td>
            <td>{a.author}</td>
            <td>
              <button onClick={() => remove(`/articles/${a.id}`)} title="Xóa bài viết">
                <Trash2 size={14} />
              </button>
            </td>
          </>
        ))}
      />
    </>
  );
}

function FilePicker({
  name,
  label,
  setImage,
}: {
  name?: string;
  label: string;
  setImage: (file: File | undefined) => void;
}) {
  return (
    <label className="file-input">
      <FileImage size={17} />
      {name || label}
      <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setImage(e.target.files?.[0])} />
    </label>
  );
}

function ContactPanel({
  contacts,
  remove,
  reload,
}: {
  contacts: Contact[];
  remove: (url: string) => void;
  reload: () => void;
}) {
  return (
    <Table
      headers={['Người gửi', 'Liên hệ', 'Chủ đề', 'Nội dung', 'Trạng thái', 'Thao tác']}
      rows={contacts.map((c) => (
        <>
          <td>
            <b>{c.fullName}</b>
            <small>{new Date(c.createdAt).toLocaleString('vi-VN')}</small>
          </td>
          <td>
            <a href={`tel:${c.phone}`}>
              <Phone size={13} /> {c.phone}
            </a>
            {c.email && (
              <a href={`mailto:${c.email}`}>
                <Mail size={13} /> {c.email}
              </a>
            )}
          </td>
          <td>{c.subject || 'Khác'}</td>
          <td className="message-cell">{c.message}</td>
          <td>
            <select
              value={c.status}
              onChange={async (e) => {
                await api.put(`/contact/${c.id}/status`, JSON.stringify(e.target.value), {
                  headers: { 'Content-Type': 'application/json' },
                });
                reload();
              }}
            >
              <option value="New">Mới</option>
              <option value="Contacted">Đã liên hệ</option>
              <option value="Closed">Đã xử lý</option>
            </select>
          </td>
          <td>
            <button onClick={() => remove(`/contact/${c.id}`)} title="Xóa liên hệ">
              <Trash2 size={14} />
            </button>
          </td>
        </>
      ))}
    />
  );
}

function CategoryPanel({
  type,
  categories,
  reload,
  remove,
}: {
  type: string;
  categories: (Category | ArticleCategory)[];
  reload: () => void;
  remove: (url: string) => void;
}) {
  const [value, setValue] = useState('');
  return (
    <>
      <div className="simple-form">
        <input
          placeholder={type === 'categories' ? 'Tên danh mục sản phẩm' : 'Tên danh mục tin tức'}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <button
          className="primary"
          onClick={async () => {
            if (value.trim()) {
              await api.post(type === 'categories' ? '/categories' : '/article-categories', {
                name: value,
                slug: slugify(value),
              });
              setValue('');
              reload();
            }
          }}
        >
          <Plus size={16} /> Thêm
        </button>
      </div>
      <Table
        headers={['Tên danh mục', 'Slug', 'Thao tác']}
        rows={categories.map((c) => (
          <>
            <td>
              <b>{c.name}</b>
            </td>
            <td>{c.slug}</td>
            <td>
              <button
                onClick={() => remove(`${type === 'categories' ? '/categories' : '/article-categories'}/${c.id}`)}
                title="Xóa danh mục"
              >
                <Trash2 size={14} />
              </button>
            </td>
          </>
        ))}
      />
    </>
  );
}

function Table({ headers, rows }: { headers: string[]; rows: React.ReactNode[] }) {
  return (
    <section className="panel table-panel">
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {headers.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((r, i) => <tr key={i}>{r}</tr>)
            ) : (
              <tr>
                <td colSpan={headers.length}>Chưa có dữ liệu.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default App;
