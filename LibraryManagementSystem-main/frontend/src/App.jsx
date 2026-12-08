import React, { useEffect, useMemo, useRef, useState } from "react";
import "./style.css";
import "./App.css";
import {
  BookOpen,
  LayoutDashboard,
  Library,
  Users,
  ArrowLeftRight,
  LogOut,
  Search,
  Plus,
  RefreshCw,
  Trash2,
  Edit3,
  CheckCircle,
  Menu,
  X,
  GraduationCap,
  AlertCircle,
  Clock,
  Sun,
  Moon,
  Receipt,
  User,
  KeyRound,
  Download,
  FileText,
} from "lucide-react";

const API = (
  import.meta.env.VITE_API_URL ||
  "https://pageturn-backend-three.vercel.app/api"
).replace(/\/+$/, "");

async function request(path, { token, ...options } = {}) {
  if (!API) {
    throw new Error("API URL is not configured.");
  }

  let res;

  try {
    res = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new Error(
      `Cannot reach the API at ${API}. Check your backend deployment and database.`,
    );
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  return data;
}

const date = (v) =>
  v
    ? new Date(v).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "—";

// Local date (not UTC), so "today" is correct in India
const today = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

// Only the fields the book form needs (no extra DB columns)
const bookToForm = (b) => ({
  title: b.title || "",
  author: b.author || "",
  isbn: b.isbn || "",
  category_id: b.category_id || "",
  publisher: b.publisher || "",
  published_year: b.published_year || "",
  total_copies: b.total_copies || 1,
});

// Days left until a due date (0 = today, negative = late)
const daysLeft = (v) => {
  if (!v) return 999;
  const due = new Date(v);
  due.setHours(0, 0, 0, 0);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.round((due - now) / 86400000);
};

// Label and color for a loan row
const loanState = (r) => {
  if (r.status === "returned") return { cls: "returned", label: "Returned" };
  if (r.overdue_days > 0) return { cls: "overdue", label: "Overdue" };

  const left = daysLeft(r.due_date);
  if (left >= 0 && left <= 2) {
    return {
      cls: "soon",
      label:
        left === 0
          ? "Due today"
          : left === 1
            ? "Due tomorrow"
            : `Due in ${left} days`,
    };
  }
  return { cls: "issued", label: "Issued" };
};

// ---------- EXPORT HELPERS ----------
const isoDate = (v) => (v ? new Date(v).toLocaleDateString("en-CA") : "");

const escapeHtml = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// Download a CSV file (opens in Excel / Google Sheets)
function downloadCSV(filename, headers, rows) {
  const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const text = [headers, ...rows]
    .map((r) => r.map(cell).join(","))
    .join("\r\n");

  // \uFEFF makes Excel show the ₹ sign correctly
  const blob = new Blob(["\uFEFF" + text], {
    type: "text/csv;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Open a clean print page. The user chooses "Save as PDF".
function printPDF(title, summary, headers, rows) {
  const w = window.open("", "_blank");
  if (!w) return false;

  const head = headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("");
  const body = rows
    .map(
      (r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join("")}</tr>`,
    )
    .join("");

  w.document.write(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>
  @page { size: A4 landscape; margin: 14mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #12231b; }
  .top { display: flex; justify-content: space-between; align-items: flex-end;
         border-bottom: 3px solid #1f7a5a; padding-bottom: 10px; margin-bottom: 14px; }
  h1 { margin: 0; font-size: 22px; }
  .brand { color: #1f7a5a; font-weight: 700; font-size: 13px; letter-spacing: 1px; }
  .meta { color: #536559; font-size: 12px; margin-bottom: 12px; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; }
  th { background: #1f7a5a; color: #fff; text-align: left; padding: 8px; }
  td { padding: 7px 8px; border-bottom: 1px solid #dfe8e2; }
  tr:nth-child(even) td { background: #f3f8f5; }
  th, td { overflow-wrap: anywhere; }
  tr { page-break-inside: avoid; }
  .foot { margin-top: 14px; color: #82938a; font-size: 10px; }
</style>
</head>
<body>
  <div class="top">
    <div>
      <div class="brand">PAGETURN LIBRARY</div>
      <h1>${escapeHtml(title)}</h1>
    </div>
    <div class="meta">Generated ${new Date().toLocaleString()}</div>
  </div>
  <div class="meta">${escapeHtml(summary)}</div>
  <table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>
  <div class="foot">PageTurn Library Management System</div>
</body>
</html>`);

  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 400);
  return true;
}

// ---------- THEMES ----------
const THEMES = [
  { id: "light", name: "Emerald", dark: false, colors: ["#2a9a72", "#145a42"] },
  { id: "dark", name: "Midnight", dark: true, colors: ["#63efb3", "#0b1d16"] },
  { id: "ocean", name: "Ocean", dark: false, colors: ["#2b9be0", "#0b5a94"] },
  { id: "sunset", name: "Sunset", dark: false, colors: ["#f2793f", "#c43c1b"] },
  {
    id: "violet",
    name: "Violet night",
    dark: true,
    colors: ["#b9a2ff", "#7c5cf0"],
  },
  {
    id: "graphite",
    name: "Graphite",
    dark: true,
    colors: ["#7df3e1", "#14b8a6"],
  },
  {
    id: "crimson",
    name: "Crimson",
    dark: true,
    colors: ["#ff7a88", "#7a0a1a"],
  },
  {
    id: "obsidian",
    name: "Obsidian",
    dark: true,
    colors: ["#f4f4f5", "#050505"],
  },
  { id: "steel", name: "Steel", dark: false, colors: ["#8b97a8", "#334155"] },
];

const FX_DEFAULT = { glow: "soft", glass: "on", motion: "on", aurora: "on" };

const isDarkTheme = (id) => THEMES.find((t) => t.id === id)?.dark ?? false;

const PAGE_SIZE = 10;

const emptyBookForm = {
  title: "",
  author: "",
  isbn: "",
  category_id: "",
  publisher: "",
  published_year: "",
  total_copies: 1,
};

const emptyMemberForm = {
  name: "",
  email: "",
  password: "",
  role: "student",
};

const emptyPasswordForm = {
  current_password: "",
  new_password: "",
  confirm: "",
};

const emptyIssueForm = {
  book_id: "",
  user_id: "",
  due_date: "",
};

export default function App() {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("pageTurnSession"));
    } catch {
      return null;
    }
  });

  const [page, setPage] = useState("dashboard");
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [borrows, setBorrows] = useState([]);
  const [fines, setFines] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [fineRule, setFineRule] = useState(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [pageNum, setPageNum] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [mobile, setMobile] = useState(false);

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("pageTurnTheme");
    return THEMES.some((t) => t.id === saved) ? saved : "light";
  });

  const [fx, setFx] = useState(() => {
    try {
      return {
        ...FX_DEFAULT,
        ...JSON.parse(localStorage.getItem("pageTurnFx") || "{}"),
      };
    } catch {
      return FX_DEFAULT;
    }
  });

  const [login, setLogin] = useState({
    email: "",
    password: "",
  });

  const [modal, setModal] = useState("");
  const [editing, setEditing] = useState(null);

  const [bookForm, setBookForm] = useState(emptyBookForm);
  const [memberForm, setMemberForm] = useState(emptyMemberForm);
  const [issueForm, setIssueForm] = useState(emptyIssueForm);
  const [passwordForm, setPasswordForm] = useState(emptyPasswordForm);
  const [pwError, setPwError] = useState("");
  const [viewBook, setViewBook] = useState(null);

  const token = session?.token;
  const role = session?.user?.role;

  const admin = role === "admin";
  const librarian = role === "librarian";
  const staff = admin || librarian;
  const student = role === "student" || role === "member";

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("pageTurnTheme", theme);
  }, [theme]);

  // visual effects (glow, glass, motion, background)
  useEffect(() => {
    const root = document.documentElement.dataset;
    root.glow = fx.glow;
    root.glass = fx.glass;
    root.motion = fx.motion;
    root.aurora = fx.aurora;

    try {
      localStorage.setItem("pageTurnFx", JSON.stringify(fx));
    } catch {
      /* private mode: ignore */
    }
  }, [fx]);

  const timer = useRef(null);

  const flash = (msg, isError = false) => {
    setNotice(isError ? "" : msg);
    setError(isError ? msg : "");

    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setNotice("");
      setError("");
    }, 4500);
  };

  // Expired or invalid token: sign the user out
  const fail = (e) => {
    if (e.status === 401 && token) {
      logout();
      flash("Session expired. Please sign in again.", true);
      return;
    }
    flash(e.message, true);
  };

  // LOAD APPLICATION DATA
  const load = async () => {
    if (!token) return;

    setBusy(true);

    try {
      const [b, c, br, f, rule, res] = await Promise.all([
        request("/books", { token }),
        request("/books/categories", { token }),
        request("/borrows", { token }),
        request("/borrows/fines", { token }),
        // optional: do not break the page if the backend is older
        request("/borrows/fine-rule", { token }).catch(() => null),
        request("/reservations", { token }).catch(() => []),
      ]);

      setFineRule(rule);
      setBooks(b);
      setCategories(c);
      setBorrows(br);
      setFines(f);
      setReservations(res);

      if (staff) {
        const m = await request("/auth/members", { token });
        setMembers(m);
      } else {
        setMembers([]);
      }
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (token) load();
  }, [token, role]);

  // LOGIN
  const signIn = async (e) => {
    e.preventDefault();
    setBusy(true);

    try {
      const s = await request("/auth/login", {
        method: "POST",
        body: JSON.stringify(login),
      });

      localStorage.setItem("pageTurnSession", JSON.stringify(s));
      setSession(s);
      setPage("dashboard");
      setLogin({ email: "", password: "" });

      flash("Welcome back.");
    } catch (e) {
      flash(e.message, true);
    } finally {
      setBusy(false);
    }
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("pageTurnSession");
    setSession(null);
    setPage("dashboard");
    setBooks([]);
    setMembers([]);
    setBorrows([]);
    setFines([]);
    setReservations([]);
  };

  // SAVE BOOK
  const saveBook = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        ...bookForm,
        category_id: bookForm.category_id || null,
        published_year: bookForm.published_year || null,
        total_copies: Number(bookForm.total_copies),
      };

      await request(editing ? `/books/${editing}` : "/books", {
        token,
        method: editing ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      setModal("");
      setEditing(null);
      setBookForm(emptyBookForm);

      flash(editing ? "Book updated." : "Book added.");
      await load();
    } catch (e) {
      fail(e);
    }
  };

  // DELETE BOOK
  const deleteBook = async (id) => {
    if (!admin) return;

    if (!window.confirm("Delete this book?")) return;

    try {
      await request(`/books/${id}`, {
        token,
        method: "DELETE",
      });

      flash("Book deleted.");
      await load();
    } catch (e) {
      fail(e);
    }
  };

  // ADD MEMBER
  const addMember = async (e) => {
    e.preventDefault();

    if (!admin) return;

    try {
      await request("/auth/members", {
        token,
        method: "POST",
        body: JSON.stringify(memberForm),
      });

      setModal("");
      setMemberForm(emptyMemberForm);

      flash("Account created successfully.");
      await load();
    } catch (e) {
      fail(e);
    }
  };

  // ISSUE BOOK
  const issue = async (e) => {
    e.preventDefault();

    if (!staff) return;

    try {
      await request("/borrows", {
        token,
        method: "POST",
        body: JSON.stringify(issueForm),
      });

      setModal("");
      setIssueForm(emptyIssueForm);

      flash("Book issued successfully.");
      await load();
    } catch (e) {
      fail(e);
    }
  };

  // RESERVE A BOOK
  const reserveBook = async (bookId) => {
    try {
      await request("/reservations", {
        token,
        method: "POST",
        body: JSON.stringify({ book_id: bookId }),
      });
      setModal("");
      flash("Book reserved. We will keep your place in the queue.");
      await load();
    } catch (e) {
      fail(e);
    }
  };

  // CANCEL A RESERVATION
  const cancelReservation = async (id) => {
    if (!window.confirm("Cancel this reservation?")) return;
    try {
      await request(`/reservations/${id}`, { token, method: "DELETE" });
      flash("Reservation cancelled.");
      await load();
    } catch (e) {
      fail(e);
    }
  };

  // RETURN BOOK
  const returnBook = async (id) => {
    if (!staff) return;

    try {
      const r = await request(`/borrows/${id}/return`, {
        token,
        method: "PATCH",
      });

      flash(r.message);
      await load();
    } catch (e) {
      fail(e);
    }
  };

  // MARK FINE AS PAID
  const markFinePaid = async (id) => {
    if (!staff) return;

    if (!window.confirm("Mark this fine as paid?")) return;

    try {
      const result = await request(`/borrows/fines/${id}/paid`, {
        token,
        method: "PATCH",
      });

      flash(result.message);
      await load();
    } catch (e) {
      fail(e);
    }
  };

  // OPEN BOOK DETAILS
  const openDetails = (b) => {
    setViewBook(b);
    setModal("details");
  };

  // CHANGE PASSWORD
  const changePassword = async (e) => {
    e.preventDefault();
    setPwError("");

    if (passwordForm.new_password.length < 8) {
      return setPwError("New password must be at least 8 characters.");
    }
    if (passwordForm.new_password !== passwordForm.confirm) {
      return setPwError("The new passwords do not match.");
    }

    try {
      await request("/auth/password", {
        token,
        method: "PATCH",
        body: JSON.stringify({
          current_password: passwordForm.current_password,
          new_password: passwordForm.new_password,
        }),
      });

      setModal("");
      setPasswordForm(emptyPasswordForm);
      flash("Password changed successfully.");
    } catch (err) {
      setPwError(err.message);
    }
  };

  // BOOK SEARCH
  const filtered = useMemo(() => {
    const list = books.filter((b) => {
      const matchSearch = `${b.title} ${b.author} ${b.isbn || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchCategory =
        categoryFilter === "all" ||
        String(b.category_id || "") === categoryFilter;

      const inStock = Number(b.available_copies) > 0;
      const matchStock =
        stockFilter === "all" ||
        (stockFilter === "available" ? inStock : !inStock);

      return matchSearch && matchCategory && matchStock;
    });

    if (sortBy === "title") {
      list.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === "author") {
      list.sort((a, b) => a.author.localeCompare(b.author));
    } else if (sortBy === "copies") {
      list.sort(
        (a, b) => Number(b.available_copies) - Number(a.available_copies),
      );
    } else {
      list.sort((a, b) => Number(b.id) - Number(a.id)); // newest first
    }

    return list;
  }, [books, search, categoryFilter, stockFilter, sortBy]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(pageNum, totalPages);
  const pagedBooks = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const filtersActive =
    search || categoryFilter !== "all" || stockFilter !== "all";

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("all");
    setStockFilter("all");
    setSortBy("newest");
    setPageNum(1);
  };

  const active = borrows.filter((b) => b.status === "issued");
  const overdue = active.filter((b) => b.overdue_days > 0);

  // fines still growing: books that are late and not returned yet
  const accruing = overdue.reduce(
    (n, b) => n + Number(b.fine_estimate || 0),
    0,
  );

  const ruleText = fineRule
    ? `₹${fineRule.per_day} per overdue day${
        fineRule.max > 0 ? `, maximum ₹${fineRule.max} per book` : ""
      }`
    : "";

  // EXPORT (CSV or PDF)
  const doExport = (type, name, title, summary, headers, rows) => {
    if (!rows.length) {
      flash("There is nothing to export yet.", true);
      return;
    }

    if (type === "csv") {
      downloadCSV(`pageturn-${name}-${today()}.csv`, headers, rows);
      flash("CSV file downloaded.");
    } else if (!printPDF(title, summary, headers, rows)) {
      flash("Please allow pop-ups to export the PDF.", true);
    }
  };

  const exportBooks = (type) =>
    doExport(
      type,
      "books",
      "Book collection",
      `${filtered.length} book(s)${filtersActive ? " (filtered list)" : ""}`,
      [
        "Title",
        "Author",
        "ISBN",
        "Category",
        "Publisher",
        "Year",
        "Total copies",
        "Available",
      ],
      filtered.map((b) => [
        b.title,
        b.author,
        b.isbn || "",
        b.category || "Other",
        b.publisher || "",
        b.published_year || "",
        b.total_copies,
        b.available_copies,
      ]),
    );

  const exportBorrows = (type) =>
    doExport(
      type,
      "borrowing",
      staff ? "Issue and return register" : "My borrowing history",
      `${borrows.length} record(s)`,
      [
        "Book",
        "Author",
        ...(staff ? ["Member", "Email"] : []),
        "Issued",
        "Due date",
        "Returned",
        "Status",
        "Fine so far (INR)",
      ],
      borrows.map((r) => [
        r.book_title,
        r.author,
        ...(staff ? [r.member_name, r.member_email] : []),
        isoDate(r.issue_date),
        isoDate(r.due_date),
        isoDate(r.return_date),
        loanState(r).label,
        r.status === "issued" ? Number(r.fine_estimate || 0).toFixed(2) : "",
      ]),
    );

  const exportFines = (type) =>
    doExport(
      type,
      "fines",
      "Fine report",
      `${fines.length} fine(s) | Total INR ${totalFines.toFixed(2)} | Unpaid INR ${unpaidFines.toFixed(2)} | Paid INR ${paidFines.toFixed(2)}`,
      [
        "Book",
        "Member",
        "Email",
        "Amount (INR)",
        "Status",
        "Due date",
        "Returned",
      ],
      fines.map((f) => [
        f.book_title,
        f.member_name,
        f.member_email,
        Number(f.amount).toFixed(2),
        f.status === "paid" ? "Paid" : "Unpaid",
        isoDate(f.due_date),
        isoDate(f.return_date),
      ]),
    );

  // books due in the next 2 days (not late yet)
  const dueSoon = active.filter((b) => {
    const left = daysLeft(b.due_date);
    return !(b.overdue_days > 0) && left >= 0 && left <= 2;
  });

  const totalFines = fines.reduce((sum, f) => sum + Number(f.amount || 0), 0);

  const unpaidFines = fines
    .filter((f) => f.status !== "paid")
    .reduce((sum, f) => sum + Number(f.amount || 0), 0);

  const paidFines = fines
    .filter((f) => f.status === "paid")
    .reduce((sum, f) => sum + Number(f.amount || 0), 0);

  // LOGIN SCREEN
  if (!session) {
    return (
      <main className="login-page">
        <div className="login-art">
          <div className="brand">
            <span className="brand-icon">
              <BookOpen />
            </span>{" "}
            PageTurn
          </div>

          <div className="art-copy">
            <span className="eyebrow">YOUR LIBRARY, IN ONE PLACE</span>
            <h1>Every great journey starts with a book.</h1>
            <p>
              A simpler way to organise your collection, members and lending
              desk.
            </p>
          </div>

          <div className="art-bottom">
            A thoughtful space for curious minds.
          </div>
        </div>

        <form className="login-panel" onSubmit={signIn}>
          <div className="mobile-brand">
            <BookOpen /> PageTurn
          </div>

          <span className="eyebrow">LIBRARY PORTAL</span>
          <h2>Welcome back</h2>
          <p className="muted">Sign in to manage your library workspace.</p>

          {error && (
            <div className="alert error">
              <AlertCircle size={17} />
              {error}
            </div>
          )}

          <label>
            Email address
            <input
              type="email"
              required
              value={login.email}
              onChange={(e) => setLogin({ ...login, email: e.target.value })}
              placeholder="admin@example.com"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              required
              value={login.password}
              onChange={(e) => setLogin({ ...login, password: e.target.value })}
              placeholder="Enter your password"
            />
          </label>

          <button className="primary full" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"} <span>→</span>
          </button>

          <p className="login-foot">
            Ask your library administrator for an account.
          </p>
        </form>
      </main>
    );
  }

  // NAVIGATION
  const nav = [
    ["dashboard", "Overview", LayoutDashboard],
    ["books", "Books", Library],
    ...(admin ? [["members", "Members", Users]] : []),
    ["borrows", staff ? "Issue & returns" : "My borrowing", ArrowLeftRight],
    ["reservations", "Reservations", Clock],
    ["fines", "Fine Management", Receipt],
    ["profile", "My profile", User],
  ];

  const title = {
    dashboard: "Overview",
    books: "Book collection",
    members: "Library members",
    borrows: staff ? "Issue & returns" : "My borrowing",
    reservations: "Reservations",
    fines: "Fine Management",
    profile: "My profile",
  }[page];

  const roleLabel = admin
    ? "Administrator"
    : librarian
      ? "Librarian"
      : student
        ? "Student"
        : "Member";

  const modalTitle =
    modal === "book"
      ? editing
        ? "Edit book"
        : "Add a book"
      : modal === "member"
        ? "Create account"
        : modal === "details"
          ? "Book details"
          : modal === "password"
            ? "Change password"
            : "Issue a book";

  // MAIN APPLICATION
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobile ? "open" : ""}`}>
        <div className="brand">
          <span className="brand-icon">
            <BookOpen />
          </span>{" "}
          PageTurn
        </div>

        <div className="side-label">WORKSPACE</div>

        <nav>
          {nav.map(([id, label, Icon]) => (
            <button
              key={id}
              className={page === id ? "nav-item active" : "nav-item"}
              onClick={() => {
                setPage(id);
                setMobile(false);
              }}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div
            className="profile"
            role="button"
            tabIndex={0}
            title="My profile"
            onClick={() => {
              setPage("profile");
              setMobile(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") setPage("profile");
            }}
          >
            <div className="avatar">
              {session.user.name?.[0]?.toUpperCase()}
            </div>

            <div>
              <b>{session.user.name}</b>
              <small>
                {admin
                  ? "Administrator"
                  : librarian
                    ? "Librarian"
                    : student
                      ? "Student"
                      : "Member"}
              </small>
            </div>
          </div>

          <button className="logout" onClick={logout}>
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobile(!mobile)}>
            {mobile ? <X /> : <Menu />}
          </button>

          <div>
            <div className="crumb">
              PAGE TURN <span>/</span> {title.toUpperCase()}
            </div>
            <h1>{title}</h1>
          </div>

          <div className="top-actions">
            <label className="global-search">
              <Search size={16} />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPageNum(1);
                  if (e.target.value) setPage("books");
                }}
                placeholder="Search books…"
                aria-label="Search books"
              />
            </label>

            <button
              className="icon-btn theme-toggle"
              onClick={() => setTheme(isDarkTheme(theme) ? "light" : "dark")}
              title={
                isDarkTheme(theme)
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              aria-label="Toggle color theme"
            >
              {isDarkTheme(theme) ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <span className="today">
              {new Date().toLocaleDateString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </span>

            <button className="icon-btn" onClick={load} title="Refresh">
              <RefreshCw size={17} />
            </button>

            <div className="avatar small">
              {session.user.name?.[0]?.toUpperCase()}
            </div>
          </div>
        </header>

        {(error || notice) && (
          <div className={`toast ${error ? "error" : ""}`}>
            {error || notice}
            <button
              onClick={() => {
                setError("");
                setNotice("");
              }}
            >
              ×
            </button>
          </div>
        )}

        {/* DASHBOARD */}
        {page === "dashboard" && (
          <>
            <div className="welcome">
              <div>
                <span className="eyebrow">LIBRARY SNAPSHOT</span>

                <h2>
                  Good{" "}
                  {new Date().getHours() < 12
                    ? "morning"
                    : new Date().getHours() < 18
                      ? "afternoon"
                      : "evening"}
                  , {session.user.name.split(" ")[0]}.
                </h2>

                <p>Here’s what’s happening in your library today.</p>
              </div>

              <div className="welcome-mark">
                <GraduationCap size={40} />
              </div>
            </div>

            {dueSoon.length > 0 && (
              <div className="due-banner">
                <span className="due-icon">
                  <Clock size={20} />
                </span>

                <div>
                  <b>
                    {dueSoon.length} book{dueSoon.length > 1 ? "s" : ""} due in
                    the next 2 days
                  </b>
                  <small>
                    {dueSoon
                      .slice(0, 3)
                      .map((r) => r.book_title)
                      .join(", ")}
                    {dueSoon.length > 3 ? "…" : ""}
                  </small>
                </div>

                <button className="text-btn" onClick={() => setPage("borrows")}>
                  View →
                </button>
              </div>
            )}

            <div className="stats">
              <Stat
                icon={BookOpen}
                label="Total books"
                value={books.reduce(
                  (n, b) => n + Number(b.total_copies || 0),
                  0,
                )}
                tone="blue"
              />

              <Stat
                icon={ArrowLeftRight}
                label="Issued books"
                value={active.length}
                tone="orange"
              />

              {staff && (
                <Stat
                  icon={Users}
                  label="Members"
                  value={
                    members.filter((m) =>
                      ["member", "student"].includes(m.role),
                    ).length
                  }
                  tone="purple"
                />
              )}

              <Stat
                icon={Clock}
                label="Overdue books"
                value={overdue.length}
                tone="red"
              />
            </div>

            <Charts books={books} borrows={borrows} fines={fines} />

            <div className="content-grid">
              <section className="panel">
                <div className="panel-head">
                  <div>
                    <h3>Recent lending activity</h3>
                    <p>Latest books issued and returned</p>
                  </div>

                  <button
                    className="text-btn"
                    onClick={() => setPage("borrows")}
                  >
                    View all →
                  </button>
                </div>

                <BorrowTable
                  rows={borrows.slice(0, 5)}
                  staff={staff}
                  onReturn={returnBook}
                />
              </section>

              <section className="panel quick-panel">
                <div className="panel-head">
                  <div>
                    <h3>Quick actions</h3>
                    <p>Common library tasks</p>
                  </div>
                </div>

                {staff ? (
                  <>
                    <button
                      className="quick-action"
                      onClick={() => {
                        setEditing(null);
                        setBookForm(emptyBookForm);
                        setModal("book");
                      }}
                    >
                      <span className="quick-icon blue">
                        <Plus />
                      </span>

                      <span>
                        <b>Add a new book</b>
                        <small>Add a title to your collection</small>
                      </span>

                      <span className="arrow">→</span>
                    </button>

                    <button
                      className="quick-action"
                      onClick={() => setModal("issue")}
                    >
                      <span className="quick-icon purple">
                        <ArrowLeftRight />
                      </span>

                      <span>
                        <b>Issue a book</b>
                        <small>Lend a copy to a student</small>
                      </span>

                      <span className="arrow">→</span>
                    </button>

                    {admin && (
                      <button
                        className="quick-action"
                        onClick={() => {
                          setMemberForm(emptyMemberForm);
                          setModal("member");
                        }}
                      >
                        <span className="quick-icon green">
                          <Users />
                        </span>

                        <span>
                          <b>Create an account</b>
                          <small>Add a student or librarian</small>
                        </span>

                        <span className="arrow">→</span>
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    className="quick-action"
                    onClick={() => setPage("books")}
                  >
                    <span className="quick-icon blue">
                      <Search />
                    </span>

                    <span>
                      <b>Explore books</b>
                      <small>Browse the library collection</small>
                    </span>

                    <span className="arrow">→</span>
                  </button>
                )}
              </section>
            </div>

            <section className="panel table-panel">
              <div className="panel-head">
                <div>
                  <h3>Recently added books</h3>
                  <p>Your latest additions to the collection</p>
                </div>

                <button className="text-btn" onClick={() => setPage("books")}>
                  Browse collection →
                </button>
              </div>

              <BookTable
                rows={books.slice(0, 5)}
                admin={admin}
                staff={staff}
                onEdit={(b) => {
                  setEditing(b.id);
                  setBookForm(bookToForm(b));
                  setModal("book");
                }}
                onView={openDetails}
                onDelete={deleteBook}
              />
            </section>
          </>
        )}

        {/* BOOKS */}
        {page === "books" && (
          <section className="panel page-panel">
            <div className="panel-head">
              <div>
                <h3>
                  All books <span className="count">{filtered.length}</span>
                </h3>

                <p>Search and manage the library collection.</p>
              </div>

              <ExportButtons onExport={exportBooks} />

              {staff && (
                <button
                  className="primary"
                  onClick={() => {
                    setEditing(null);
                    setBookForm(emptyBookForm);
                    setModal("book");
                  }}
                >
                  <Plus size={17} /> Add book
                </button>
              )}
            </div>

            <div className="searchbox">
              <Search size={17} />

              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPageNum(1);
                }}
                placeholder="Search by title, author or ISBN…"
              />
            </div>

            <div className="filter-bar">
              <label>
                Category
                <select
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value);
                    setPageNum(1);
                  }}
                >
                  <option value="all">All categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Availability
                <select
                  value={stockFilter}
                  onChange={(e) => {
                    setStockFilter(e.target.value);
                    setPageNum(1);
                  }}
                >
                  <option value="all">All books</option>
                  <option value="available">Available now</option>
                  <option value="unavailable">Out of stock</option>
                </select>
              </label>

              <label>
                Sort by
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPageNum(1);
                  }}
                >
                  <option value="newest">Newest first</option>
                  <option value="title">Title (A–Z)</option>
                  <option value="author">Author (A–Z)</option>
                  <option value="copies">Most copies available</option>
                </select>
              </label>

              {filtersActive && (
                <button
                  type="button"
                  className="text-btn clear-btn"
                  onClick={clearFilters}
                >
                  <X size={14} /> Clear filters
                </button>
              )}
            </div>

            <BookTable
              rows={pagedBooks}
              admin={admin}
              staff={staff}
              onEdit={(b) => {
                setEditing(b.id);
                setBookForm(bookToForm(b));
                setModal("book");
              }}
              onView={openDetails}
              onDelete={deleteBook}
            />

            <Pagination
              page={safePage}
              totalPages={totalPages}
              total={filtered.length}
              onChange={setPageNum}
            />
          </section>
        )}

        {/* MEMBERS - ADMIN ONLY */}
        {page === "members" && admin && (
          <section className="panel page-panel">
            <div className="panel-head">
              <div>
                <h3>
                  Accounts <span className="count">{members.length}</span>
                </h3>

                <p>Students and librarians registered with your library.</p>
              </div>

              <button
                className="primary"
                onClick={() => {
                  setMemberForm(emptyMemberForm);
                  setModal("member");
                }}
              >
                <Plus size={17} /> Create account
              </button>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>NAME</th>
                    <th>EMAIL</th>
                    <th>ROLE</th>
                    <th>JOINED</th>
                  </tr>
                </thead>

                <tbody>
                  {members.map((m) => (
                    <tr key={m.id}>
                      <td>
                        <div className="person">
                          <span className="avatar pale">
                            {m.name?.[0]?.toUpperCase()}
                          </span>
                          <b>{m.name}</b>
                        </div>
                      </td>

                      <td>{m.email}</td>

                      <td>
                        <span className="status issued">
                          {m.role === "librarian" ? "Librarian" : "Student"}
                        </span>
                      </td>

                      <td>{date(m.created_at)}</td>
                    </tr>
                  ))}

                  {!members.length && <Empty cols={4} />}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* BORROWING */}
        {page === "borrows" && (
          <section className="panel page-panel">
            <div className="panel-head">
              <div>
                <h3>
                  {staff ? "Issue & return register" : "My borrowed books"}{" "}
                  <span className="count">{borrows.length}</span>
                </h3>

                <p>
                  {staff
                    ? "Track loans, due dates and returns."
                    : "Your current and previous loans."}
                </p>
              </div>

              <ExportButtons onExport={exportBorrows} />

              {staff && (
                <button className="primary" onClick={() => setModal("issue")}>
                  <Plus size={17} /> Issue book
                </button>
              )}
            </div>

            <BorrowTable rows={borrows} staff={staff} onReturn={returnBook} />
          </section>
        )}

        {/* RESERVATIONS */}
        {page === "reservations" && (
          <section className="panel page-panel">
            <div className="panel-head">
              <div>
                <h3>
                  {staff ? "Reservation queue" : "My reservations"}{" "}
                  <span className="count">{reservations.length}</span>
                </h3>
                <p>
                  {staff
                    ? "Students who have reserved books."
                    : "Books you are waiting for."}
                </p>
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>BOOK</th>
                    {staff && <th>MEMBER</th>}
                    <th>RESERVED ON</th>
                    <th>QUEUE</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {reservations.length === 0 && (
                    <tr>
                      <td colSpan={staff ? 6 : 5}>No reservations yet.</td>
                    </tr>
                  )}
                  {reservations.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <b>{r.book_title}</b>
                        <small className="subline">{r.author}</small>
                      </td>
                      {staff && <td>{r.member_name}</td>}
                      <td>{date(r.created_at)}</td>
                      <td>
                        {r.status === "active" ? `#${r.queue_position}` : "—"}
                      </td>
                      <td>
                        <span
                          className={`status ${
                            r.status !== "active"
                              ? "returned"
                              : Number(r.available_copies) > 0 &&
                                  Number(r.queue_position) === 1
                                ? "available"
                                : "issued"
                          }`}
                        >
                          {r.status !== "active"
                            ? r.status
                            : Number(r.available_copies) > 0 &&
                                Number(r.queue_position) === 1
                              ? "Ready to collect"
                              : "Waiting"}
                        </span>
                      </td>
                      <td>
                        {r.status === "active" && (
                          <button
                            className="return-btn"
                            onClick={() => cancelReservation(r.id)}
                          >
                            Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* MY PROFILE */}
        {page === "profile" && (
          <>
            <section className="panel page-panel profile-card">
              <div className="profile-hero">
                <div className="avatar big">
                  {session.user.name?.[0]?.toUpperCase()}
                </div>

                <div>
                  <h2>{session.user.name}</h2>
                  <p className="muted">{session.user.email}</p>
                  <span className="role-badge">{roleLabel}</span>
                </div>
              </div>

              <dl className="detail-grid">
                <div>
                  <dt>Full name</dt>
                  <dd>{session.user.name}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{session.user.email || "—"}</dd>
                </div>
                <div>
                  <dt>Role</dt>
                  <dd>{roleLabel}</dd>
                </div>
                <div>
                  <dt>Theme</dt>
                  <dd>{THEMES.find((t) => t.id === theme)?.name}</dd>
                </div>
              </dl>

              <div className="theme-picker">
                <span className="picker-label">Appearance</span>

                <div className="theme-grid">
                  {THEMES.map((t) => (
                    <button
                      type="button"
                      key={t.id}
                      className={
                        theme === t.id ? "theme-card active" : "theme-card"
                      }
                      aria-pressed={theme === t.id}
                      onClick={() => setTheme(t.id)}
                    >
                      <span
                        className="swatch"
                        style={{
                          background: `linear-gradient(135deg, ${t.colors[0]}, ${t.colors[1]})`,
                        }}
                      />
                      <b>{t.name}</b>
                      <small>{t.dark ? "Dark" : "Light"}</small>
                    </button>
                  ))}
                </div>
              </div>

              <div className="fx-picker">
                <span className="picker-label">Effects</span>

                <div className="fx-grid">
                  <FxRow
                    title="Glow"
                    hint="Neon edges and light"
                    value={fx.glow}
                    options={[
                      ["off", "Off"],
                      ["soft", "Soft"],
                      ["strong", "Strong"],
                    ]}
                    onChange={(v) => setFx({ ...fx, glow: v })}
                  />

                  <FxRow
                    title="Glass blur"
                    hint="Frosted glass cards"
                    value={fx.glass}
                    options={[
                      ["on", "On"],
                      ["off", "Off"],
                    ]}
                    onChange={(v) => setFx({ ...fx, glass: v })}
                  />

                  <FxRow
                    title="Background glow"
                    hint="Soft colour behind the page"
                    value={fx.aurora}
                    options={[
                      ["on", "On"],
                      ["off", "Off"],
                    ]}
                    onChange={(v) => setFx({ ...fx, aurora: v })}
                  />

                  <FxRow
                    title="Animations"
                    hint="Moving background and fades"
                    value={fx.motion}
                    options={[
                      ["on", "On"],
                      ["off", "Off"],
                    ]}
                    onChange={(v) => setFx({ ...fx, motion: v })}
                  />
                </div>
              </div>

              <div className="profile-actions">
                <button
                  className="primary"
                  onClick={() => {
                    setPasswordForm(emptyPasswordForm);
                    setPwError("");
                    setModal("password");
                  }}
                >
                  <KeyRound size={16} /> Change password
                </button>

                <button className="secondary" onClick={logout}>
                  Sign out
                </button>
              </div>
            </section>

            <h3 className="section-title">
              {staff ? "Library activity" : "My activity"}
            </h3>

            <div className="stats">
              <Stat
                icon={ArrowLeftRight}
                label={staff ? "Total loans" : "Books borrowed"}
                value={borrows.length}
                tone="blue"
              />
              <Stat
                icon={BookOpen}
                label={staff ? "Active loans" : "Currently issued"}
                value={active.length}
                tone="green"
              />
              <Stat
                icon={Clock}
                label="Due soon"
                value={dueSoon.length}
                tone="orange"
              />
              <Stat
                icon={Receipt}
                label="Unpaid fines"
                value={`₹${unpaidFines.toFixed(2)}`}
                tone="red"
              />
            </div>
          </>
        )}

        {/* FINE MANAGEMENT */}
        {page === "fines" && (
          <>
            <div className="stats">
              <Stat
                icon={Receipt}
                label="Total fines"
                value={`₹${totalFines.toFixed(2)}`}
                tone="blue"
              />

              <Stat
                icon={Clock}
                label="Unpaid fines"
                value={`₹${unpaidFines.toFixed(2)}`}
                tone="red"
              />

              <Stat
                icon={CheckCircle}
                label="Paid fines"
                value={`₹${paidFines.toFixed(2)}`}
                tone="green"
              />

              <Stat
                icon={AlertCircle}
                label="Growing now"
                value={`₹${accruing.toFixed(2)}`}
                tone="orange"
              />
            </div>

            <section className="panel page-panel">
              <div className="panel-head">
                <div>
                  <h3>
                    Fine records <span className="count">{fines.length}</span>
                  </h3>

                  <p>
                    {ruleText
                      ? `Fine rule: ${ruleText}.`
                      : "Track overdue fines and payment status."}
                  </p>
                </div>

                <ExportButtons onExport={exportFines} />
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>BOOK</th>
                      <th>MEMBER</th>
                      <th>FINE AMOUNT</th>
                      <th>STATUS</th>
                      {staff && <th>ACTION</th>}
                    </tr>
                  </thead>

                  <tbody>
                    {fines.map((f) => (
                      <tr key={f.fine_id}>
                        <td>
                          <div className="book-cell">
                            <span className="book-cover">
                              <BookOpen size={18} />
                            </span>

                            <b>{f.book_title}</b>
                          </div>
                        </td>

                        <td>
                          <b>{f.member_name}</b>
                          <small className="subline">{f.member_email}</small>
                        </td>

                        <td>
                          <strong>₹{Number(f.amount).toFixed(2)}</strong>
                        </td>

                        <td>
                          <span
                            className={`status ${
                              f.status === "paid" ? "returned" : "overdue"
                            }`}
                          >
                            {f.status === "paid" ? "Paid" : "Unpaid"}
                          </span>
                        </td>

                        {staff && (
                          <td>
                            {f.status !== "paid" ? (
                              <button
                                className="return-btn"
                                onClick={() => markFinePaid(f.fine_id)}
                              >
                                <CheckCircle size={15} />
                                Mark as Paid
                              </button>
                            ) : (
                              <span className="muted">Completed</span>
                            )}
                          </td>
                        )}
                      </tr>
                    ))}

                    {!fines.length && <Empty cols={staff ? 5 : 4} />}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {busy && (
          <div className="loading">
            <span className="spinner" /> Updating library data…
          </div>
        )}
      </main>

      {/* MODALS */}
      {modal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal("");
          }}
        >
          <div className="modal">
            <div className="modal-head">
              <div>
                <span className="eyebrow">LIBRARY MANAGEMENT</span>

                <h2>{modalTitle}</h2>
              </div>

              <button className="icon-btn" onClick={() => setModal("")}>
                <X />
              </button>
            </div>

            {/* BOOK DETAILS */}
            {modal === "details" && viewBook && (
              <div className="details">
                <div className="details-hero">
                  <span className="book-cover big">
                    <BookOpen size={28} />
                  </span>

                  <div>
                    <h3>{viewBook.title}</h3>
                    <p className="muted">by {viewBook.author}</p>

                    <span
                      className={`status ${
                        Number(viewBook.available_copies) > 0
                          ? "available"
                          : "unavailable"
                      }`}
                    >
                      {Number(viewBook.available_copies) > 0
                        ? "Available now"
                        : "Out of stock"}
                    </span>
                  </div>
                </div>

                <dl className="detail-grid">
                  <div>
                    <dt>ISBN</dt>
                    <dd>{viewBook.isbn || "—"}</dd>
                  </div>
                  <div>
                    <dt>Category</dt>
                    <dd>{viewBook.category || "Other"}</dd>
                  </div>
                  <div>
                    <dt>Publisher</dt>
                    <dd>{viewBook.publisher || "—"}</dd>
                  </div>
                  <div>
                    <dt>Published year</dt>
                    <dd>{viewBook.published_year || "—"}</dd>
                  </div>
                  <div>
                    <dt>Total copies</dt>
                    <dd>{viewBook.total_copies}</dd>
                  </div>
                  <div>
                    <dt>Available copies</dt>
                    <dd>{viewBook.available_copies}</dd>
                  </div>
                </dl>

                <div className="modal-actions">
                  {staff && (
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => {
                        setEditing(viewBook.id);
                        setBookForm(bookToForm(viewBook));
                        setModal("book");
                      }}
                    >
                      Edit book
                    </button>
                  )}

                  {!staff &&
                    !reservations.some(
                      (r) =>
                        Number(r.book_id) === Number(viewBook.id) &&
                        r.status === "active",
                    ) && (
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => reserveBook(viewBook.id)}
                      >
                        {Number(viewBook.available_copies) > 0
                          ? "Pre-book this book"
                          : "Reserve this book"}
                      </button>
                    )}

                  <button
                    type="button"
                    className="primary"
                    onClick={() => setModal("")}
                  >
                    Close
                  </button>
                </div>
              </div>
            )}

            {/* CHANGE PASSWORD FORM */}
            {modal === "password" && (
              <form onSubmit={changePassword}>
                {pwError && (
                  <div className="alert error">
                    <AlertCircle size={17} />
                    {pwError}
                  </div>
                )}

                <label>
                  Current password
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={passwordForm.current_password}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        current_password: e.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  New password
                  <input
                    type="password"
                    required
                    minLength="8"
                    autoComplete="new-password"
                    value={passwordForm.new_password}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        new_password: e.target.value,
                      })
                    }
                  />
                  <small className="hint">At least 8 characters.</small>
                </label>

                <label>
                  Confirm new password
                  <input
                    type="password"
                    required
                    autoComplete="new-password"
                    value={passwordForm.confirm}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        confirm: e.target.value,
                      })
                    }
                  />
                </label>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => setModal("")}
                  >
                    Cancel
                  </button>

                  <button className="primary">Update password</button>
                </div>
              </form>
            )}

            {/* BOOK FORM */}
            {modal === "book" && (
              <form onSubmit={saveBook}>
                <div className="form-grid">
                  <label className="wide">
                    Book title
                    <input
                      required
                      value={bookForm.title}
                      onChange={(e) =>
                        setBookForm({
                          ...bookForm,
                          title: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label>
                    Author
                    <input
                      required
                      value={bookForm.author}
                      onChange={(e) =>
                        setBookForm({
                          ...bookForm,
                          author: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label>
                    ISBN
                    <input
                      value={bookForm.isbn || ""}
                      onChange={(e) =>
                        setBookForm({
                          ...bookForm,
                          isbn: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label>
                    Category
                    <select
                      value={bookForm.category_id || ""}
                      onChange={(e) =>
                        setBookForm({
                          ...bookForm,
                          category_id: e.target.value,
                        })
                      }
                    >
                      <option value="">Uncategorised</option>

                      {categories.map((c) => (
                        <option value={c.id} key={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Publisher
                    <input
                      value={bookForm.publisher || ""}
                      onChange={(e) =>
                        setBookForm({
                          ...bookForm,
                          publisher: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label>
                    Published year
                    <input
                      type="number"
                      min="1000"
                      max="2100"
                      value={bookForm.published_year || ""}
                      onChange={(e) =>
                        setBookForm({
                          ...bookForm,
                          published_year: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label>
                    Total copies
                    <input
                      type="number"
                      min="1"
                      required
                      value={bookForm.total_copies}
                      onChange={(e) =>
                        setBookForm({
                          ...bookForm,
                          total_copies: e.target.value,
                        })
                      }
                    />
                  </label>
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => setModal("")}
                  >
                    Cancel
                  </button>

                  <button className="primary">
                    {editing ? "Save changes" : "Add book"}
                  </button>
                </div>
              </form>
            )}

            {/* ACCOUNT FORM */}
            {modal === "member" && admin && (
              <form onSubmit={addMember}>
                <label>
                  Full name
                  <input
                    required
                    value={memberForm.name}
                    onChange={(e) =>
                      setMemberForm({
                        ...memberForm,
                        name: e.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Email address
                  <input
                    type="email"
                    required
                    value={memberForm.email}
                    onChange={(e) =>
                      setMemberForm({
                        ...memberForm,
                        email: e.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Account role
                  <select
                    value={memberForm.role}
                    onChange={(e) =>
                      setMemberForm({
                        ...memberForm,
                        role: e.target.value,
                      })
                    }
                  >
                    <option value="student">Student</option>
                    <option value="librarian">Librarian</option>
                  </select>
                </label>

                <label>
                  Temporary password
                  <input
                    type="password"
                    minLength="8"
                    required
                    value={memberForm.password}
                    onChange={(e) =>
                      setMemberForm({
                        ...memberForm,
                        password: e.target.value,
                      })
                    }
                  />
                  <small className="hint">
                    At least 8 characters. Share this securely with the user.
                  </small>
                </label>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => setModal("")}
                  >
                    Cancel
                  </button>

                  <button className="primary">Create account</button>
                </div>
              </form>
            )}

            {/* ISSUE FORM */}
            {modal === "issue" && staff && (
              <form onSubmit={issue}>
                <label>
                  Select book
                  <select
                    required
                    value={issueForm.book_id}
                    onChange={(e) =>
                      setIssueForm({
                        ...issueForm,
                        book_id: e.target.value,
                      })
                    }
                  >
                    <option value="">Choose an available book</option>

                    {books
                      .filter((b) => Number(b.available_copies) > 0)
                      .map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.title} — {b.available_copies} available
                        </option>
                      ))}
                  </select>
                </label>

                <label>
                  Select student
                  <select
                    required
                    value={issueForm.user_id}
                    onChange={(e) =>
                      setIssueForm({
                        ...issueForm,
                        user_id: e.target.value,
                      })
                    }
                  >
                    <option value="">Choose a student</option>

                    {members
                      .filter((m) => ["member", "student"].includes(m.role))
                      .map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.email})
                        </option>
                      ))}
                  </select>
                </label>

                <label>
                  Due date
                  <input
                    type="date"
                    required
                    min={today()}
                    value={issueForm.due_date}
                    onChange={(e) =>
                      setIssueForm({
                        ...issueForm,
                        due_date: e.target.value,
                      })
                    }
                  />
                  {fineRule && (
                    <small className="hint">Late fee: {ruleText}.</small>
                  )}
                </label>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => setModal("")}
                  >
                    Cancel
                  </button>

                  <button className="primary">Confirm issue</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// DASHBOARD CHARTS (no extra library needed)
function Charts({ books, borrows, fines }) {
  // 1) Books by category
  const byCategory = useMemo(() => {
    const map = {};
    books.forEach((b) => {
      const name = b.category || "Other";
      map[name] = (map[name] || 0) + Number(b.total_copies || 0);
    });
    return Object.entries(map)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [books]);

  const maxCat = Math.max(1, ...byCategory.map((c) => c.count));

  // 2) Books issued per month (last 6 months)
  const monthly = useMemo(() => {
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        key: `${d.getFullYear()}-${d.getMonth()}`,
        label: d.toLocaleDateString(undefined, { month: "short" }),
        count: 0,
      });
    }
    borrows.forEach((r) => {
      if (!r.issue_date) return;
      const d = new Date(r.issue_date);
      const m = months.find(
        (x) => x.key === `${d.getFullYear()}-${d.getMonth()}`,
      );
      if (m) m.count += 1;
    });
    return months;
  }, [borrows]);

  const maxMonth = Math.max(1, ...monthly.map((m) => m.count));
  const W = 300;
  const H = 130;
  const pts = monthly.map((m, i) => ({
    x: 20 + (i * (W - 40)) / (monthly.length - 1),
    y: H - 20 - (m.count / maxMonth) * (H - 44),
    ...m,
  }));
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join(" ");
  const area = `${line} L${pts[pts.length - 1].x},${H - 20} L${pts[0].x},${H - 20} Z`;

  // 3) Loan status
  const status = useMemo(() => {
    const returned = borrows.filter((r) => r.status === "returned").length;
    const overdue = borrows.filter(
      (r) => r.status === "issued" && r.overdue_days > 0,
    ).length;
    const onTime = borrows.filter(
      (r) => r.status === "issued" && !(r.overdue_days > 0),
    ).length;
    return [
      { label: "Returned", value: returned, cls: "seg-returned" },
      { label: "Issued", value: onTime, cls: "seg-issued" },
      { label: "Overdue", value: overdue, cls: "seg-overdue" },
    ];
  }, [borrows]);

  const totalLoans = status.reduce((n, x) => n + x.value, 0);
  const R = 40;
  const C = 2 * Math.PI * R;
  let offset = 0;

  // 4) Top borrowed books
  const topBooks = useMemo(() => {
    const map = {};
    borrows.forEach((r) => {
      map[r.book_title] = (map[r.book_title] || 0) + 1;
    });
    return Object.entries(map)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [borrows]);

  const maxTop = Math.max(1, ...topBooks.map((t) => t.count));

  // 5) Borrowing by weekday (Monday to Sunday)
  const weekdays = useMemo(() => {
    const days = ["M", "T", "W", "T", "F", "S", "S"].map((label) => ({
      label,
      count: 0,
    }));
    borrows.forEach((r) => {
      if (!r.issue_date) return;
      const d = new Date(r.issue_date).getDay(); // 0 = Sunday
      days[(d + 6) % 7].count += 1;
    });
    return days;
  }, [borrows]);

  const maxDay = Math.max(1, ...weekdays.map((d) => d.count));

  // 6) Fines: paid and unpaid
  const fineSplit = useMemo(() => {
    const sum = (list) => list.reduce((n, f) => n + Number(f.amount || 0), 0);
    const paid = sum(fines.filter((f) => f.status === "paid"));
    const unpaid = sum(fines.filter((f) => f.status !== "paid"));
    return { paid, unpaid, total: paid + unpaid };
  }, [fines]);

  const paidPct = fineSplit.total
    ? Math.round((fineSplit.paid / fineSplit.total) * 100)
    : 0;

  return (
    <>
      <div className="charts-grid">
        <section className="panel chart-card">
          <div className="panel-head">
            <div>
              <h3>Books by category</h3>
              <p>Total copies in each category</p>
            </div>
          </div>

          {byCategory.length ? (
            <div className="bar-list">
              {byCategory.map((c, i) => (
                <div className="bar-row" key={c.name}>
                  <span className="bar-label">{c.name}</span>
                  <div className="bar-track">
                    <div
                      className={`bar-fill bar-${i % 4}`}
                      style={{ width: `${(c.count / maxCat) * 100}%` }}
                    />
                  </div>
                  <b className="bar-value">{c.count}</b>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted chart-empty">No books yet.</p>
          )}
        </section>

        <section className="panel chart-card">
          <div className="panel-head">
            <div>
              <h3>Books issued per month</h3>
              <p>Last 6 months</p>
            </div>
          </div>

          <svg viewBox={`0 0 ${W} ${H}`} className="line-chart" role="img">
            <defs>
              <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" className="area-stop-top" />
                <stop offset="100%" className="area-stop-bottom" />
              </linearGradient>
            </defs>

            {[0, 0.5, 1].map((t) => (
              <line
                key={t}
                x1="20"
                x2={W - 20}
                y1={H - 20 - t * (H - 44)}
                y2={H - 20 - t * (H - 44)}
                className="grid-line"
              />
            ))}

            <path d={area} fill="url(#areaFill)" />
            <path d={line} className="line-path" />

            {pts.map((p) => (
              <g key={p.key}>
                <circle cx={p.x} cy={p.y} r="4" className="line-dot" />
                {p.count > 0 && (
                  <text x={p.x} y={p.y - 9} className="dot-label">
                    {p.count}
                  </text>
                )}
                <text x={p.x} y={H - 4} className="axis-label">
                  {p.label}
                </text>
              </g>
            ))}
          </svg>
        </section>

        <section className="panel chart-card">
          <div className="panel-head">
            <div>
              <h3>Loan status</h3>
              <p>All borrowing records</p>
            </div>
          </div>

          <div className="donut-wrap">
            <svg viewBox="0 0 100 100" className="donut" role="img">
              <defs>
                <linearGradient id="dg-returned" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#7fd0ff" />
                  <stop offset="100%" stopColor="#2f7df0" />
                </linearGradient>
                <linearGradient id="dg-issued" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffd36b" />
                  <stop offset="100%" stopColor="#f08a1c" />
                </linearGradient>
                <linearGradient id="dg-overdue" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ff8a7a" />
                  <stop offset="100%" stopColor="#e3283e" />
                </linearGradient>
                <radialGradient id="dg-core">
                  <stop
                    offset="0%"
                    stopColor="var(--donut-core, #ffffff)"
                    stopOpacity="0.16"
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--donut-core, #ffffff)"
                    stopOpacity="0"
                  />
                </radialGradient>
              </defs>

              <circle
                cx="50"
                cy="50"
                r="34"
                fill="url(#dg-core)"
                className="donut-core"
              />
              <circle cx="50" cy="50" r="47" className="donut-orbit" />
              <circle cx="50" cy="50" r={R} className="donut-bg" />
              {totalLoans > 0 &&
                (() => {
                  const parts = status.filter((x) => x.value > 0);
                  const many = parts.length > 1;
                  const gap = many ? 10 : 0;
                  let off = 0;
                  return parts.map((x, i) => {
                    const raw = (x.value / totalLoans) * C;
                    const len = Math.max(0.1, raw - gap);
                    const el = (
                      <circle
                        key={x.label}
                        cx="50"
                        cy="50"
                        r={R}
                        className={`donut-seg ${x.cls}`}
                        stroke={`url(#dg-${x.cls.replace("seg-", "")})`}
                        strokeLinecap={many ? "round" : "butt"}
                        strokeDasharray={`${len} ${C - len}`}
                        strokeDashoffset={-(off + gap / 2)}
                        style={{
                          "--len": len,
                          "--c": C,
                          "--d": `${i * 0.18}s`,
                        }}
                      />
                    );
                    off += raw;
                    return el;
                  });
                })()}
              <g className="donut-spin">
                <circle cx="50" cy="3" r="1.6" className="donut-spark" />
              </g>
              <text x="50" y="43" className="donut-total">
                {totalLoans}
              </text>
              <text x="50" y="64" className="donut-sub">
                loans
              </text>
            </svg>

            <ul className="legend">
              {status.map((x) => (
                <li key={x.label}>
                  <span className={`legend-dot ${x.cls}`} />
                  {x.label}
                  <b>{x.value}</b>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <div className="charts-grid">
        <section className="panel chart-card">
          <div className="panel-head">
            <div>
              <h3>Most borrowed books</h3>
              <p>Top 5 by number of loans</p>
            </div>
          </div>

          {topBooks.length ? (
            <div className="bar-list">
              {topBooks.map((t, i) => (
                <div className="bar-row" key={t.name}>
                  <span className="bar-label" title={t.name}>
                    {t.name}
                  </span>
                  <div className="bar-track">
                    <div
                      className={`bar-fill bar-${i % 4}`}
                      style={{ width: `${(t.count / maxTop) * 100}%` }}
                    />
                  </div>
                  <b className="bar-value">{t.count}</b>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted chart-empty">No borrowing yet.</p>
          )}
        </section>

        <section className="panel chart-card">
          <div className="panel-head">
            <div>
              <h3>Borrowing by weekday</h3>
              <p>Which days are the busiest</p>
            </div>
          </div>

          <svg viewBox={`0 0 ${W} ${H}`} className="line-chart" role="img">
            <defs>
              <linearGradient id="barFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" className="bar-stop-top" />
                <stop offset="100%" className="bar-stop-bottom" />
              </linearGradient>
            </defs>

            {[0, 0.5, 1].map((t) => (
              <line
                key={t}
                x1="20"
                x2={W - 20}
                y1={H - 20 - t * (H - 44)}
                y2={H - 20 - t * (H - 44)}
                className="grid-line"
              />
            ))}

            {weekdays.map((d, i) => {
              const slot = (W - 40) / 7;
              const h = (d.count / maxDay) * (H - 44);
              const x = 20 + slot * i + (slot - 22) / 2;

              return (
                <g key={i}>
                  <rect
                    x={x}
                    y={H - 20 - h}
                    width="22"
                    height={d.count ? Math.max(h, 3) : 0}
                    rx="6"
                    className="col-bar"
                  />
                  {d.count > 0 && (
                    <text x={x + 11} y={H - 20 - h - 5} className="dot-label">
                      {d.count}
                    </text>
                  )}
                  <text x={x + 11} y={H - 4} className="axis-label">
                    {d.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </section>

        <section className="panel chart-card">
          <div className="panel-head">
            <div>
              <h3>Fines overview</h3>
              <p>Paid and unpaid amounts</p>
            </div>
          </div>

          {fineSplit.total > 0 ? (
            <div className="stack-wrap">
              <div className="stack-total">
                ₹{fineSplit.total.toFixed(2)}
                <small>{paidPct}% collected</small>
              </div>

              <div className="stack-bar">
                <span
                  className="stack-seg paid"
                  style={{ width: `${paidPct}%` }}
                />
                <span
                  className="stack-seg unpaid"
                  style={{ width: `${100 - paidPct}%` }}
                />
              </div>

              <ul className="legend">
                <li>
                  <span className="legend-dot dot-paid" />
                  Paid
                  <b>₹{fineSplit.paid.toFixed(2)}</b>
                </li>
                <li>
                  <span className="legend-dot dot-unpaid" />
                  Unpaid
                  <b>₹{fineSplit.unpaid.toFixed(2)}</b>
                </li>
              </ul>
            </div>
          ) : (
            <p className="muted chart-empty">No fines yet.</p>
          )}
        </section>
      </div>
    </>
  );
}

// EFFECT SWITCH (small segmented control)
function FxRow({ title, hint, value, options, onChange }) {
  return (
    <div className="fx-row">
      <div>
        <b>{title}</b>
        <small>{hint}</small>
      </div>

      <div className="seg" role="group" aria-label={title}>
        {options.map(([val, label]) => (
          <button
            type="button"
            key={val}
            className={value === val ? "active" : ""}
            aria-pressed={value === val}
            onClick={() => onChange(val)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

// EXPORT BUTTONS
function ExportButtons({ onExport }) {
  return (
    <div className="export-btns">
      <button
        type="button"
        className="secondary"
        title="Download as CSV (Excel)"
        onClick={() => onExport("csv")}
      >
        <Download size={15} /> CSV
      </button>

      <button
        type="button"
        className="secondary"
        title="Save as PDF"
        onClick={() => onExport("pdf")}
      >
        <FileText size={15} /> PDF
      </button>
    </div>
  );
}

// PAGINATION
function Pagination({ page, totalPages, total, onChange }) {
  if (total === 0) return null;

  const from = (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  // Show: 1 ... 4 5 6 ... 12
  const pages = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) {
      pages.push(p);
    } else if (pages[pages.length - 1] !== "…") {
      pages.push("…");
    }
  }

  return (
    <div className="pagination">
      <span className="page-info">
        Showing {from}–{to} of {total} books
      </span>

      <div className="page-buttons">
        <button disabled={page === 1} onClick={() => onChange(page - 1)}>
          ← Prev
        </button>

        {pages.map((p, i) =>
          p === "…" ? (
            <span key={`dots-${i}`} className="dots">
              …
            </span>
          ) : (
            <button
              key={p}
              className={p === page ? "page-num active" : "page-num"}
              onClick={() => onChange(p)}
            >
              {p}
            </button>
          ),
        )}

        <button
          disabled={page === totalPages}
          onClick={() => onChange(page + 1)}
        >
          Next →
        </button>
      </div>
    </div>
  );
}

// STATISTICS CARD
function Stat({ icon: Icon, label, value, tone }) {
  return (
    <div className="stat-card">
      <span className={`stat-icon ${tone}`}>
        <Icon size={19} aria-hidden="true" />
      </span>

      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

// EMPTY TABLE
function Empty({ cols }) {
  return (
    <tr>
      <td colSpan={cols} className="empty">
        <span className="empty-icon">
          <BookOpen size={22} />
        </span>

        <b>No records found</b>
        <small>There is nothing to display here yet.</small>
      </td>
    </tr>
  );
}

// BOOK TABLE
function BookTable({ rows, admin, staff, onView, onEdit, onDelete }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>BOOK</th>
            <th>AUTHOR</th>
            <th>CATEGORY</th>
            <th>AVAILABILITY</th>
            {staff && <th>ACTIONS</th>}
          </tr>
        </thead>

        <tbody>
          {rows.map((b) => (
            <tr key={b.id}>
              <td>
                <button
                  type="button"
                  className="book-cell book-link"
                  title="View details"
                  onClick={() => onView(b)}
                >
                  <span className="book-cover">
                    <BookOpen size={18} />
                  </span>

                  <span>
                    <b>{b.title}</b>
                    <small>{b.isbn || "ISBN not added"}</small>
                  </span>
                </button>
              </td>

              <td>{b.author}</td>
              <td>{b.category || "Other"}</td>

              <td>
                <span
                  className={`status ${
                    b.available_copies > 0 ? "available" : "unavailable"
                  }`}
                >
                  {b.available_copies} / {b.total_copies} available
                </span>
              </td>

              {staff && (
                <td>
                  <div className="actions">
                    <button title="Edit" onClick={() => onEdit(b)}>
                      <Edit3 size={16} />
                    </button>

                    {admin && (
                      <button title="Delete" onClick={() => onDelete(b.id)}>
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}

          {!rows.length && <Empty cols={staff ? 5 : 4} />}
        </tbody>
      </table>
    </div>
  );
}

// BORROWING TABLE
function BorrowTable({ rows, staff, onReturn }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>BOOK</th>
            {staff && <th>MEMBER</th>}
            <th>ISSUED</th>
            <th>DUE DATE</th>
            <th>STATUS</th>
            {staff && <th>ACTION</th>}
          </tr>
        </thead>

        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>
                <div className="book-cell">
                  <span className="book-cover">
                    <BookOpen size={18} />
                  </span>

                  <span>
                    <b>{r.book_title}</b>
                    <small>{r.author}</small>
                  </span>
                </div>
              </td>

              {staff && (
                <td>
                  <span className="member-name">{r.member_name}</span>

                  <small className="subline">{r.member_email}</small>
                </td>
              )}

              <td>{date(r.issue_date)}</td>
              <td>{date(r.due_date)}</td>

              <td>
                <span className={`status ${loanState(r).cls}`}>
                  {loanState(r).label}
                </span>

                {r.status === "issued" && Number(r.fine_estimate) > 0 && (
                  <small className="fine-live">
                    Fine so far: ₹{Number(r.fine_estimate).toFixed(2)}
                  </small>
                )}
              </td>

              {staff && (
                <td>
                  {r.status === "issued" ? (
                    <button
                      className="return-btn"
                      onClick={() => onReturn(r.id)}
                    >
                      <CheckCircle size={15} /> Return
                    </button>
                  ) : (
                    <span className="muted">Complete</span>
                  )}
                </td>
              )}
            </tr>
          ))}

          {!rows.length && <Empty cols={staff ? 6 : 4} />}
        </tbody>
      </table>
    </div>
  );
}
