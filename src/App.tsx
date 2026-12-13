import { useEffect, useLayoutEffect, useRef, useState } from "react"

type Page = "home" | "products" | "detail" | "colors" | "cart" | "checkout" | "about" | "technology" | "gallery" | "search" | "auth" | "account" | "faq" | "support" | "policies" | "compare"
type Product = {
  id: number
  name: string
  meta: string
  price: number
  color: string
  accent: string
  tag?: string
  kind: "single" | "set"
  size?: 12 | 24 | 36 | 72
  nib: "Brush" | "Chisel" | "Brush / Chisel"
  theme: "Tự chọn" | "Basic" | "Pastel" | "Manga" | "Master" | "Creative"
}

type CartItem = {
  cartKey: string
  productId: number
  product: Product
  title: string
  variantSubtitle: string
  skuCode: string
  variantColorOrType: string
  price: number
  quantity: number
}

type AddToCartOptions = {
  variantColorOrType?: string
  variantSubtitle?: string
  skuCode?: string
}

type CheckoutMode = "buy_now" | "cart"
type CartCouponState = "idle" | "invalid" | "applied"
type PendingCheckout =
  | { mode: "buy_now"; item: CartItem }
  | { mode: "cart" }

const products: Product[] = [
  {
    id: 1,
    name: "MARKO-ART Single Marker Pen",
    meta: "Chọn màu tại trang chi tiết",
    price: 39000,
    color: "#f83f91",
    accent: "#ff8abf",
    tag: "Best Seller · Bán chạy",
    kind: "single",
    nib: "Brush / Chisel",
    theme: "Tự chọn",
  },
  {
    id: 2,
    name: "Set 12 Basic Colors",
    meta: "12 màu · Dữ liệu sản phẩm mẫu",
    price: 399000,
    color: "#ff824d",
    accent: "#ffd84d",
    tag: "Hot",
    kind: "set",
    size: 12,
    nib: "Brush / Chisel",
    theme: "Basic",
  },
  {
    id: 3,
    name: "Set 24 Pastel Tones",
    meta: "24 màu · Dữ liệu sản phẩm mẫu",
    price: 749000,
    color: "#f76aa8",
    accent: "#b7f6f4",
    tag: "New · Hàng mới",
    kind: "set",
    size: 24,
    nib: "Brush",
    theme: "Pastel",
  },
  {
    id: 4,
    name: "Set 36 Manga Colors",
    meta: "36 màu · Dữ liệu sản phẩm mẫu",
    price: 999000,
    color: "#7540f5",
    accent: "#f83f91",
    tag: "Hot",
    kind: "set",
    size: 36,
    nib: "Brush / Chisel",
    theme: "Manga",
  },
  {
    id: 5,
    name: "Set 72 Master Edition",
    meta: "72 màu · Dữ liệu sản phẩm mẫu",
    price: 1899000,
    color: "#55399a",
    accent: "#59dcdd",
    tag: "Best Seller · Bán chạy",
    kind: "set",
    size: 72,
    nib: "Brush / Chisel",
    theme: "Master",
  },
  {
    id: 6,
    name: "Combo Creative Color Lab",
    meta: "Combo chủ đề · Dữ liệu sản phẩm mẫu",
    price: 529000,
    color: "#59dcdd",
    accent: "#7540f5",
    tag: "Mới",
    kind: "set",
    nib: "Chisel",
    theme: "Creative",
  },
]

const swatches = [
  ["P-01", "#F83F91", "Hồng"],
  ["P-02", "#F76AA8", "Hồng"],
  ["R-01", "#F04E4E", "Đỏ"],
  ["O-01", "#FF824D", "Cam"],
  ["Y-01", "#FFD84D", "Vàng"],
  ["G-01", "#57C878", "Xanh lá"],
  ["C-01", "#59DCDD", "Cyan"],
  ["C-02", "#22BFE5", "Xanh"],
  ["B-01", "#4879E8", "Xanh"],
  ["V-01", "#7540F5", "Tím"],
  ["V-02", "#55399A", "Tím"],
  ["N-01", "#302E36", "Trung tính"],
] as const

type ColorCatalogEntry = {
  code: string
  hex: string
  name: string
  family:
    | "Hồng"
    | "Đỏ"
    | "Cam"
    | "Vàng"
    | "Xanh lá"
    | "Xanh"
    | "Tím"
    | "Trung tính"
  pairWith: string
}

const colorCatalog: ColorCatalogEntry[] = [
  // Hồng (4)
  { code: "P-01", hex: "#F83F91", name: "Hồng Neon", family: "Hồng", pairWith: "P-03" },
  { code: "P-02", hex: "#F96AB2", name: "Hồng Phấn", family: "Hồng", pairWith: "P-03" },
  { code: "P-03", hex: "#FFB3D9", name: "Hồng Pastel", family: "Hồng", pairWith: "P-02" },
  { code: "P-04", hex: "#C91E6E", name: "Hồng Mận", family: "Hồng", pairWith: "P-01" },
  // Đỏ (4)
  { code: "R-01", hex: "#EF4747", name: "Đỏ Tươi", family: "Đỏ", pairWith: "R-02" },
  { code: "R-02", hex: "#FF6B78", name: "Đỏ San Hô", family: "Đỏ", pairWith: "O-02" },
  { code: "R-03", hex: "#C81D32", name: "Đỏ Thẫm", family: "Đỏ", pairWith: "R-01" },
  { code: "R-04", hex: "#8C172B", name: "Đỏ Rượu", family: "Đỏ", pairWith: "R-03" },
  // Cam (4)
  { code: "O-01", hex: "#FF8142", name: "Cam Rực", family: "Cam", pairWith: "O-02" },
  { code: "O-02", hex: "#FFB27D", name: "Cam Đào", family: "Cam", pairWith: "Y-02" },
  { code: "O-03", hex: "#FF5722", name: "Cam Neon", family: "Cam", pairWith: "O-01" },
  { code: "O-04", hex: "#CC5828", name: "Cam Đất", family: "Cam", pairWith: "Y-04" },
  // Vàng (4)
  { code: "Y-01", hex: "#FFD447", name: "Vàng Nắng", family: "Vàng", pairWith: "Y-02" },
  { code: "Y-02", hex: "#FFF08A", name: "Vàng Chanh Pastel", family: "Vàng", pairWith: "G-03" },
  { code: "Y-03", hex: "#F5B700", name: "Vàng Nghệ", family: "Vàng", pairWith: "Y-01" },
  { code: "Y-04", hex: "#D99B26", name: "Vàng Đất", family: "Vàng", pairWith: "O-04" },
  // Xanh lá (5)
  { code: "G-01", hex: "#4BCB73", name: "Xanh Lá Tươi", family: "Xanh lá", pairWith: "G-02" },
  { code: "G-02", hex: "#98F0A8", name: "Xanh Bạc Hà", family: "Xanh lá", pairWith: "C-01" },
  { code: "G-03", hex: "#B5E635", name: "Xanh Chanh Neon", family: "Xanh lá", pairWith: "Y-02" },
  { code: "G-04", hex: "#1D9A6C", name: "Xanh Ngọc Lục", family: "Xanh lá", pairWith: "G-01" },
  { code: "G-05", hex: "#185C45", name: "Xanh Rừng", family: "Xanh lá", pairWith: "G-04" },
  // Xanh — Blue & Cyan (6)
  { code: "C-01", hex: "#4ADFD7", name: "Cyan", family: "Xanh", pairWith: "C-02" },
  { code: "C-02", hex: "#14BEE3", name: "Xanh Thiên Thanh", family: "Xanh", pairWith: "B-02" },
  { code: "B-01", hex: "#4279EA", name: "Xanh Coban", family: "Xanh", pairWith: "B-02" },
  { code: "B-02", hex: "#8CCBFF", name: "Xanh Phấn", family: "Xanh", pairWith: "C-01" },
  { code: "B-03", hex: "#2249B8", name: "Xanh Hoàng Gia", family: "Xanh", pairWith: "B-01" },
  { code: "B-04", hex: "#1A275C", name: "Xanh Đêm", family: "Xanh", pairWith: "B-03" },
  // Tím (5)
  { code: "V-01", hex: "#743FF8", name: "Tím Neon", family: "Tím", pairWith: "V-03" },
  { code: "V-02", hex: "#563B9A", name: "Tím Đậm", family: "Tím", pairWith: "V-01" },
  { code: "V-03", hex: "#C4A1FF", name: "Tím Oải Hương", family: "Tím", pairWith: "P-03" },
  { code: "V-04", hex: "#B845F5", name: "Tím Phong Lan", family: "Tím", pairWith: "V-03" },
  { code: "V-05", hex: "#361B66", name: "Tím Than", family: "Tím", pairWith: "V-02" },
  // Trung tính (4)
  { code: "N-01", hex: "#2C2C34", name: "Đen Than", family: "Trung tính", pairWith: "N-02" },
  { code: "N-02", hex: "#6D6E7A", name: "Xám Lạnh", family: "Trung tính", pairWith: "N-03" },
  { code: "N-03", hex: "#C4C5CF", name: "Xám Bạc", family: "Trung tính", pairWith: "N-04" },
  { code: "N-04", hex: "#F2E9E1", name: "Kem Ấm", family: "Trung tính", pairWith: "O-02" },
]

const money = (value: number) => `${value.toLocaleString("vi-VN")}đ`

function buildCartItemData(
  baseProduct: Product,
  options?: AddToCartOptions,
): Omit<CartItem, "quantity"> {
  if (baseProduct.kind === "single") {
    const matchedCode =
      options?.skuCode?.replace(/^Mã minh họa:\s*/i, "") ??
      baseProduct.meta.match(/[A-Z]-\d{2}/)?.[0] ??
      "P-01"
    const foundCatalog = colorCatalog.find((c) => c.code === matchedCode)
    const fallbackSwatch =
      swatches.find((s) => s[0] === matchedCode) ?? swatches[0]
    const colorName = foundCatalog ? foundCatalog.name : fallbackSwatch[2]
    const code = foundCatalog ? foundCatalog.code : fallbackSwatch[0]
    const hex = foundCatalog ? foundCatalog.hex : fallbackSwatch[1]
    const variantColorOrType =
      options?.variantColorOrType ?? `${colorName}-${code}`
    const variantSubtitle =
      options?.variantSubtitle ?? `Marker đơn — ${colorName}`
    const skuCode = options?.skuCode ?? `Mã minh họa: ${code}`
    const cartKey = `${baseProduct.id}_${variantColorOrType}_${baseProduct.price}`
    return {
      cartKey,
      productId: baseProduct.id,
      product: {
        ...baseProduct,
        color: hex,
        accent: hex,
        meta: `${variantSubtitle} · ${skuCode}`,
      },
      title: baseProduct.name,
      variantSubtitle,
      skuCode,
      variantColorOrType,
      price: baseProduct.price,
    }
  }

  const setCode = baseProduct.size ? `SET-${baseProduct.size}` : "COMBO-LAB"
  const variantColorOrType =
    options?.variantColorOrType ?? `${baseProduct.theme}-${setCode}`
  const variantSubtitle =
    options?.variantSubtitle ??
    `${baseProduct.size ? `Bộ ${baseProduct.size} màu` : "Combo chủ đề"} — ${baseProduct.theme} (${baseProduct.nib})`
  const skuCode = options?.skuCode ?? `Mã minh họa: ${setCode}`
  const cartKey = `${baseProduct.id}_${variantColorOrType}_${baseProduct.price}`

  return {
    cartKey,
    productId: baseProduct.id,
    product: baseProduct,
    title: baseProduct.name,
    variantSubtitle,
    skuCode,
    variantColorOrType,
    price: baseProduct.price,
  }
}

const defaultOrderItems: CartItem[] = [
  {
    ...buildCartItemData(products[0], {
      variantColorOrType: "Hồng-P-01",
      variantSubtitle: "Marker đơn — Hồng",
      skuCode: "Mã minh họa: P-01",
    }),
    quantity: 1,
  },
  {
    ...buildCartItemData(products[3]),
    quantity: 1,
  },
  {
    ...buildCartItemData(products[4]),
    quantity: 1,
  },
]

function Icon({
  name,
}: {
  name: "search" | "bag" | "menu" | "user" | "arrow" | "heart" | "minus" | "plus" | "copy" | "close"
}) {
  const paths = {
    search: (
      <>
        <circle cx="11" cy="11" r="6.5" />
        <path d="m16 16 4.5 4.5" />
      </>
    ),
    bag: (
      <>
        <path d="M5 8.5h14l-1 12H6z" />
        <path d="M9 9V6a3 3 0 0 1 6 0v3" />
      </>
    ),
    menu: (
      <>
        <path d="M4 7h16M4 12h16M4 17h16" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 21a7 7 0 0 1 14 0" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14M14 7l5 5-5 5" />
      </>
    ),
    heart: (
      <path d="M20.8 4.8a5.5 5.5 0 0 0-7.8 0L12 5.9l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.4a5.5 5.5 0 0 0 0-7.8Z" />
    ),
    minus: <path d="M5 12h14" />,
    plus: <path d="M12 5v14M5 12h14" />,
    copy: (
      <>
        <rect x="8" y="8" width="11" height="11" rx="2" />
        <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
      </>
    ),
    close: <path d="m6 6 12 12M18 6 6 18" />,
  }
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

function MarkerArt({
  product,
  large = false,
  surface = "light",
}: {
  product: Product
  large?: boolean
  surface?: "light" | "dark"
}) {
  const markerByCode: Record<string, string> = {
    "P-01": "p01",
    "P-02": "p02",
    "P-03": "p03",
    "P-04": "p04",
    "R-01": "r01",
    "R-02": "red",
    "R-03": "r03",
    "R-04": "r04",
    "O-01": "o01",
    "O-02": "orange",
    "O-03": "o03",
    "O-04": "gold",
    "Y-01": "y01",
    "Y-02": "yellow",
    "Y-03": "y03",
    "Y-04": "y04",
    "G-01": "g01",
    "G-02": "g02",
    "G-03": "g03",
    "G-04": "green",
    "G-05": "g05",
    "C-01": "c01",
    "C-02": "c02",
    "B-01": "b01",
    "B-02": "blue",
    "B-03": "b03",
    "B-04": "b04",
    "V-01": "v01",
    "V-02": "v02",
    "V-03": "v03",
    "V-04": "v04",
    "V-05": "purple",
    "N-01": "n01",
    "N-02": "n02",
    "N-03": "n03",
    "N-04": "n04",
  }
  const flippedMarkers = new Set(["g05", "o03", "r03", "v03"])
  const matchedCode =
    product.meta.match(/[A-Z]-\d{2}/)?.[0] ??
    swatches.find(
      ([, hex]) => hex.toLowerCase() === product.color.toLowerCase(),
    )?.[0] ??
    "P-01"
  const markerName = markerByCode[matchedCode] ?? "pink"
  const imageSrc =
    product.kind === "set"
      ? `/assets/products/box-${product.size ?? "combo"}.png`
      : `/assets/products/marker-${markerName}.png`

  return (
    <div
      className={`marker-art marker-art--${product.kind} marker-art--${surface} ${
        product.kind === "single" && flippedMarkers.has(markerName)
          ? "marker-art--flipped"
          : ""
      } ${large ? "marker-art--large" : ""}`}
    >
      <img
        src={imageSrc}
        alt={
          product.kind === "set"
            ? `Hộp MARKO-ART ${product.size ? `${product.size} màu` : "Combo"}`
            : `Bút MARKO-ART màu ${matchedCode}`
        }
        draggable={false}
      />
    </div>
  )
}

function Button({
  children,
  kind = "primary",
  onClick,
  icon,
  disabled = false,
  type = "button",
  className = "",
}: {
  children: React.ReactNode
  kind?: "primary" | "secondary" | "ghost" | "dark"
  onClick?: () => void
  icon?: boolean
  disabled?: boolean
  type?: "button" | "submit"
  className?: string
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`btn btn--${kind} ${className}`.trim()}
      onClick={onClick}
    >
      {children}
      {icon && <Icon name="arrow" />}
    </button>
  )
}

function PosterSpotlightCard({
  onOpenLightbox,
  compact = false,
  badgeText = "TÁC PHẨM NỔI BẬT",
}: {
  onOpenLightbox: () => void
  compact?: boolean
  badgeText?: string
}) {
  const [tiltStyle, setTiltStyle] = useState<React.CSSProperties>({})

  const handleMove = (event: React.MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height
    const ry = (px - 0.5) * 11
    const rx = (0.5 - py) * 11
    setTiltStyle({
      "--rx": `${rx.toFixed(2)}deg`,
      "--ry": `${ry.toFixed(2)}deg`,
      "--sx": `${(px * 100).toFixed(1)}%`,
      "--sy": `${(py * 100).toFixed(1)}%`,
    } as React.CSSProperties)
  }

  return (
    <button
      type="button"
      className={`poster-spotlight-card ${compact ? "poster-spotlight-card--compact" : ""}`}
      style={tiltStyle}
      onMouseMove={handleMove}
      onMouseLeave={() => setTiltStyle({})}
      onClick={onOpenLightbox}
      aria-label="Phóng to poster MARKO-ART — Vee & Xe Sắc Màu"
    >
      <span className="poster-aura" aria-hidden="true" />
      <div className="poster-frame-inner">
        <span className="poster-floating-badge">{badgeText}</span>
        <img
          src="/assets/marko-poster.png"
          alt="Poster Pop-Art MARKO-ART: Vee lái xe vàng cùng mèo bay trên bút marker"
          className="poster-full-img"
        />
        <span className="poster-sheen" aria-hidden="true" />
        <span className="poster-zoom-pill">Phóng to chi tiết ↗</span>
      </div>
    </button>
  )
}

function PosterLightboxModal({
  open,
  onClose,
  go,
}: {
  open: boolean
  onClose: () => void
  go: (p: Page) => void
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div
      className="poster-lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Xem chi tiết poster MARKO-ART"
      onClick={onClose}
    >
      <div
        className="poster-lightbox-dialog"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="poster-lightbox-close"
          aria-label="Đóng cửa sổ phóng to"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
        <div className="poster-lightbox-media">
          <img
            src="/assets/marko-poster.png"
            alt="Poster MARKO-ART đầy đủ: Vee lái xe vàng & mèo cưỡi bút marker"
          />
        </div>
        <div className="poster-lightbox-meta">
          <span className="pop-badge pop-badge--cyan">
            TÁC PHẨM NỔI BẬT • VEE & XE SẮC MÀU
          </span>
          <h2>MARKO-ART — Chuyến Xe Sáng Tạo</h2>
          <p>
            Ấn phẩm Pop-Art nguyên bản khắc họa mascot Vee cầm lái chiếc xe vàng
            biển số MARKO băng qua thành phố neon rực rỡ cùng chú mèo phiêu lưu
            trên cây bút marker khổng lồ.
          </p>
          <div className="poster-lightbox-swatches">
            {swatches.slice(0, 6).map(([code, hex]) => (
              <span key={code} title={`${code} · ${hex}`}>
                <i style={{ background: hex }} />
                <small>{code}</small>
              </span>
            ))}
          </div>
          <div className="button-row">
            <Button
              onClick={() => {
                onClose()
                go("colors")
              }}
              icon
            >
              Khám phá bảng màu Poster
            </Button>
            <Button
              kind="ghost"
              onClick={() => {
                onClose()
                go("products")
              }}
            >
              Xem bộ Marker
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function App() {
  const [page, setPage] = useState<Page>("home")
  const [selectedProduct, setSelectedProduct] = useState(products[0])
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [buyNowItem, setBuyNowItem] = useState<CartItem | null>(null)
  const [checkoutMode, setCheckoutMode] = useState<CheckoutMode>("cart")
  const [placedOrderItems, setPlacedOrderItems] = useState<CartItem[] | null>(
    null,
  )
  const [detailQty, setDetailQty] = useState(1)
  const [selectedColor, setSelectedColor] = useState(0)
  const [family, setFamily] = useState("Tất cả")
  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState("")
  const [search, setSearch] = useState("")
  const [checkoutDone, setCheckoutDone] = useState(false)
  const [signedIn, setSignedIn] = useState(false)
  const [pendingCheckout, setPendingCheckout] =
    useState<PendingCheckout | null>(null)
  const [cartCoupon, setCartCoupon] = useState("")
  const [cartCouponState, setCartCouponState] =
    useState<CartCouponState>("idle")
  const [accountSection, setAccountSection] = useState("overview")
  const [wishlist, setWishlist] = useState<number[]>([1, 3])
  const [savedColors, setSavedColors] = useState<string[]>(["P-01", "V-01"])
  const [cartBounceTick, setCartBounceTick] = useState(0)
  const [posterLightboxOpen, setPosterLightboxOpen] = useState(false)
  const mainRef = useRef<HTMLElement | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  const cartQty = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const activeOrderItems = placedOrderItems ?? defaultOrderItems

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" })
    setMenuOpen(false)
    if (page !== "checkout") {
      setCheckoutDone(false)
    }
  }, [page])

  useLayoutEffect(() => {
    const root = mainRef.current
    if (!root) return
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

    const HERO_AND_DYNAMIC_EXCLUSION =
      ".hero, .page-hero, .info-hero, .color-page-hero, .color-tools, .swatch-grid, .gallery-hero, .gallery-poster-feature, .art-grid, .support-hero, .faq-layout, .about-hero, .detail-page > .breadcrumb, .detail-page > .detail, .listing-main, .order-card, .order-tabs, .search-results-layout, .saved-color-grid, .account-product-grid"

    const assignStaticBelowFold = (
      selector: string,
      role: string,
      staggerStep = 0,
    ) => {
      const nodes = root.querySelectorAll<HTMLElement>(selector)
      nodes.forEach((el, index) => {
        if (el.closest(HERO_AND_DYNAMIC_EXCLUSION)) return
        if (!el.dataset.reveal) {
          el.dataset.reveal = role
        }
        if (staggerStep > 0) {
          const siblingIndex = el.parentElement
            ? Array.from(el.parentElement.children).indexOf(el)
            : index
          el.style.setProperty(
            "--reveal-delay",
            `${Math.min(Math.max(siblingIndex, 0), 5) * staggerStep}ms`,
          )
        }
        if (reduced) {
          el.classList.add("is-inview")
        }
      })
    }

    assignStaticBelowFold(".section-head .eyebrow, .color-copy .eyebrow, .vee-copy .eyebrow, .specs .eyebrow, .values > .eyebrow, .warranty-head .pop-badge, .eco-copy .pop-badge", "eyebrow")
    assignStaticBelowFold(
      ".section-head h2, .color-copy h2, .vee-copy h2, .specs h2, .values h2, .brand-story h2, .warranty-head h2, .direct-support-form h2, .eco-copy h2, .about-poster-copy h2",
      "heading",
    )
    assignStaticBelowFold(
      ".section-head > p, .color-copy > p:not(.eyebrow), .vee-copy > p:not(.eyebrow), .warranty-head p, .about-poster-copy p",
      "body",
    )
    assignStaticBelowFold(
      ".category-card, .chemistry-card, .warranty-cards > article, .value-grid > article, .eco-steps > article, .about-poster-showcase .poster-spotlight-wrap, .editorial .poster-spotlight-wrap",
      "card",
      120,
    )
    assignStaticBelowFold(
      ".vee-home-accent, .vee-tech-accent, .vee-about-accent, .vee-image",
      "mascot",
    )

    if (reduced || typeof IntersectionObserver === "undefined") {
      root
        .querySelectorAll<HTMLElement>("[data-reveal]")
        .forEach((el) => el.classList.add("is-inview"))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-inview")
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.08, rootMargin: "0px 0px 40px 0px" },
    )

    root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
      if (!el.classList.contains("is-inview")) {
        observer.observe(el)
      }
    })

    return () => observer.disconnect()
  }, [page])

  const go = (next: Page) => {
    if (next === "checkout" && !signedIn) {
      setPendingCheckout((current) =>
        current ??
        (checkoutMode === "buy_now" && buyNowItem
          ? { mode: "buy_now", item: buyNowItem }
          : { mode: "cart" }),
      )
      setPage("auth")
      return
    }
    if (page === "auth" && next !== "auth" && !signedIn) {
      setPendingCheckout(null)
    }
    setPage(next)
  }
  const notify = (message: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current)
    }
    setToast(message)
    toastTimerRef.current = window.setTimeout(() => setToast(""), 3200)
  }
  const openProduct = (product: Product) => {
    setSelectedProduct(product)
    setDetailQty(1)
    go("detail")
  }
  const addToCart = (
    addedQuantity = 1,
    variant?: Product,
    options?: AddToCartOptions,
  ) => {
    const targetProduct = variant ?? selectedProduct
    if (variant) {
      setSelectedProduct(variant)
    }
    const itemData = buildCartItemData(targetProduct, options)
    setCartItems((current) => {
      const existingIndex = current.findIndex(
        (item) => item.cartKey === itemData.cartKey,
      )
      if (existingIndex > -1) {
        return current.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: item.quantity + addedQuantity }
            : item,
        )
      }
      return [...current, { ...itemData, quantity: addedQuantity }]
    })
    setCartBounceTick((tick) => tick + 1)
    notify(
      `Đã thêm ${addedQuantity} × ${itemData.variantSubtitle} (${itemData.skuCode.replace("Mã minh họa: ", "")}) vào giỏ`,
    )
  }
  const updateCartItemQty = (cartKey: string, nextQty: number) => {
    if (nextQty <= 0) {
      setCartItems((current) =>
        current.filter((item) => item.cartKey !== cartKey),
      )
      notify("Đã xóa sản phẩm khỏi giỏ hàng")
      return
    }
    setCartItems((current) =>
      current.map((item) =>
        item.cartKey === cartKey ? { ...item, quantity: nextQty } : item,
      ),
    )
  }
  const removeCartItem = (cartKey: string) => {
    setCartItems((current) =>
      current.filter((item) => item.cartKey !== cartKey),
    )
    notify("Đã xóa sản phẩm khỏi giỏ hàng")
  }
  const buyNow = (
    product: Product,
    purchaseQty = 1,
    options?: AddToCartOptions,
  ) => {
    const itemData = buildCartItemData(product, options)
    const nextBuyNowItem = { ...itemData, quantity: purchaseQty }
    setBuyNowItem(nextBuyNowItem)
    setCheckoutMode("buy_now")
    setCheckoutDone(false)
    if (signedIn) {
      go("checkout")
    } else {
      setPendingCheckout({ mode: "buy_now", item: nextBuyNowItem })
      go("auth")
    }
  }
  const startCartCheckout = () => {
    setCheckoutMode("cart")
    setBuyNowItem(null)
    setCheckoutDone(false)
    if (signedIn) {
      go("checkout")
    } else {
      setPendingCheckout({ mode: "cart" })
      go("auth")
    }
  }
  const openAccount = (section = "overview") => {
    setAccountSection(section)
    go(signedIn ? "account" : "auth")
  }
  const toggleWishlist = (id: number) => {
    setWishlist((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    )
    notify(
      wishlist.includes(id) ? "Đã xóa khỏi yêu thích" : "Đã lưu vào yêu thích",
    )
  }

  return (
    <div className="app">
      <div className="announcement">
        <span>COLOR IN MOTION</span>
        <p>Miễn phí giao hàng cho đơn mẫu từ 500.000đ</p>
        <span>CREATIVE COLOR LAB</span>
      </div>
      <header className="header">
        <button
          className="brand"
          onClick={() => go("home")}
          aria-label="MARKO-ART — Trang chủ"
        >
          <img
            src="/assets/marko-logo-light.png"
            alt="MARKO-ART"
            className="brand-logo-img"
          />
        </button>
        <nav
          className={menuOpen ? "nav nav--open" : "nav"}
          aria-label="Điều hướng chính"
        >
          <button
            onClick={() => go("home")}
            className={page === "home" ? "active" : ""}
          >
            Trang chủ
          </button>
          <button
            onClick={() => go("products")}
            className={page === "products" || page === "detail" ? "active" : ""}
          >
            Sản phẩm
          </button>
          <button
            onClick={() => go("technology")}
            className={page === "technology" ? "active" : ""}
          >
            Công nghệ
          </button>
          <button
            onClick={() => go("colors")}
            className={page === "colors" ? "active" : ""}
          >
            Bảng màu
          </button>
          <button
            onClick={() => go("gallery")}
            className={page === "gallery" ? "active" : ""}
          >
            Cảm hứng
          </button>
          <button
            onClick={() => go("support")}
            className={page === "support" || page === "faq" ? "active" : ""}
          >
            Hỗ trợ người dùng
          </button>
          <button
            onClick={() => go("about")}
            className={page === "about" ? "active" : ""}
          >
            Về chúng tôi
          </button>
        </nav>
        <div className="header-actions">
          <button aria-label="Tìm kiếm" onClick={() => go("search")}>
            <Icon name="search" />
          </button>
          <button
            aria-label="Tài khoản"
            onClick={() => openAccount()}
          >
            <Icon name="user" />
          </button>
          <button
            aria-label={`Giỏ hàng, ${cartQty} sản phẩm`}
            className="cart-button"
            onClick={() => go("cart")}
          >
            <Icon name="bag" />
            {cartQty > 0 && (
              <b key={cartBounceTick} className="cart-badge-pop">
                {cartQty}
              </b>
            )}
          </button>
          <button
            className="menu-button"
            aria-label="Mở menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
      </header>

      <main key={page} ref={mainRef} className="page-stage motion-enabled">
        {page === "home" && (
          <Home
            go={go}
            openProduct={openProduct}
            addToCart={addToCart}
            openPosterLightbox={() => setPosterLightboxOpen(true)}
          />
        )}
        {page === "products" && (
          <Products
            search={search}
            setSearch={setSearch}
            openProduct={openProduct}
            addToCart={addToCart}
            go={go}
          />
        )}
        {page === "detail" && (
          <Detail
            product={selectedProduct}
            qty={detailQty}
            setQty={setDetailQty}
            addToCart={addToCart}
            buyNow={buyNow}
            go={go}
            isFavorite={wishlist.includes(selectedProduct.id)}
            toggleFavorite={() => toggleWishlist(selectedProduct.id)}
          />
        )}
        {page === "colors" && (
          <Colors
            selected={selectedColor}
            setSelected={setSelectedColor}
            family={family}
            setFamily={setFamily}
            notify={notify}
            go={go}
            savedColors={savedColors}
            setSavedColors={setSavedColors}
            addToCart={addToCart}
          />
        )}
        {page === "cart" && (
          <Cart
            items={cartItems}
            updateItemQty={updateCartItemQty}
            removeItem={removeCartItem}
            addToCart={addToCart}
            onProceedCheckout={startCartCheckout}
            coupon={cartCoupon}
            setCoupon={setCartCoupon}
            couponState={cartCouponState}
            setCouponState={setCartCouponState}
            go={go}
          />
        )}
        {page === "checkout" && (
          <Checkout
            key={
              checkoutMode === "buy_now"
                ? `buy_now_${buyNowItem?.cartKey ?? "none"}_${buyNowItem?.quantity ?? 0}`
                : "cart_checkout"
            }
            checkoutMode={checkoutMode}
            cartItems={cartItems}
            buyNowItem={buyNowItem}
            fallbackItems={activeOrderItems}
            onPlaceOrder={(orderedRows) => {
              setPlacedOrderItems(orderedRows)
              if (checkoutMode === "buy_now") {
                setBuyNowItem(null)
              } else {
                setCartItems([])
                setCartCoupon("")
                setCartCouponState("idle")
              }
            }}
            onViewOrder={() => {
              setCheckoutDone(false)
              setSignedIn(true)
              setAccountSection("order-detail")
              go("account")
            }}
            done={checkoutDone}
            setDone={setCheckoutDone}
            go={go}
          />
        )}
        {page === "about" && (
          <About
            go={go}
            openPosterLightbox={() => setPosterLightboxOpen(true)}
          />
        )}
        {page === "technology" && <Technology go={go} />}
        {page === "gallery" && (
          <Gallery
            go={go}
            openPosterLightbox={() => setPosterLightboxOpen(true)}
          />
        )}
        {page === "search" && (
          <GlobalSearch
            query={search}
            setQuery={setSearch}
            openProduct={openProduct}
            selectCatalogColor={(idx) => setSelectedColor(idx)}
            go={go}
          />
        )}
        {page === "auth" && (
          <Auth
            showCheckoutNotice={pendingCheckout !== null}
            onSuccess={() => {
              setSignedIn(true)
              if (pendingCheckout) {
                setCheckoutMode(pendingCheckout.mode)
                setBuyNowItem(
                  pendingCheckout.mode === "buy_now"
                    ? pendingCheckout.item
                    : null,
                )
                setPendingCheckout(null)
                setCheckoutDone(false)
                setPage("checkout")
              } else {
                setAccountSection("overview")
                setPage("account")
              }
            }}
            notify={notify}
          />
        )}
        {page === "account" && (
          <Account
            section={accountSection}
            setSection={setAccountSection}
            orderItems={activeOrderItems}
            wishlist={wishlist}
            savedColors={savedColors}
            toggleWishlist={toggleWishlist}
            addToCart={addToCart}
            openProduct={openProduct}
            selectCatalogColor={(idx) => setSelectedColor(idx)}
            go={go}
            notify={notify}
            signOut={() => {
              setSignedIn(false)
              go("home")
              notify("Đã đăng xuất")
            }}
          />
        )}
        {page === "faq" && <Support mode="faq" go={go} notify={notify} />}
        {page === "support" && (
          <Support mode="contact" go={go} notify={notify} />
        )}
        {page === "policies" && <Policies />}
        {page === "compare" && <Compare openProduct={openProduct} />}
      </main>
      <Footer go={go} />
      <PosterLightboxModal
        open={posterLightboxOpen}
        onClose={() => setPosterLightboxOpen(false)}
        go={go}
      />
      {toast && (
        <div className="toast" role="status">
          <span>✓</span>
          {toast}
          <button
            type="button"
            className="toast-cart-link"
            onClick={() => {
              setToast("")
              go("cart")
            }}
          >
            Xem giỏ hàng →
          </button>
        </div>
      )}
    </div>
  )
}

function Home({
  go,
  openProduct,
  addToCart,
  openPosterLightbox,
}: {
  go: (p: Page) => void
  openProduct: (p: Product) => void
  addToCart: (q?: number, variant?: Product) => void
  openPosterLightbox: () => void
}) {
  return (
    <>
      <section className="hero">
        <div className="hero-backdrop" aria-hidden="true" />
        <div className="hero-copy">
          <p className="eyebrow light hero-seq-eyebrow">
            Creative Color Lab · 2026
          </p>
          <h1 className="hero-seq-headline">
            <span className="hero-line-mask">
              <span
                className="hero-line-inner"
                style={{ "--line-idx": 0 } as React.CSSProperties}
              >
                MAKE YOUR
              </span>
            </span>
            <span className="hero-line-mask">
              <span
                className="hero-line-inner"
                style={{ "--line-idx": 1 } as React.CSSProperties}
              >
                <em className="hero-kinetic-word">COLORS</em>{" "}
                <span className="hero-loud-tail">LOUD.</span>
              </span>
            </span>
          </h1>
          <p className="hero-lede hero-seq-sub">
            Ý tưởng của bạn. Màu sắc của bạn.
            <br />
            Thế giới sáng tạo của riêng bạn.
          </p>
          <div className="button-row hero-seq-ctas">
            <Button onClick={() => go("products")} icon>
              Khám phá sản phẩm
            </Button>
            <Button kind="secondary" onClick={() => go("colors")}>
              Xem bảng màu
            </Button>
          </div>
          <div className="hero-notes hero-seq-tags">
            <span>Minh họa</span>
            <span>Thiết kế</span>
            <span>Lettering</span>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-logo hero-seq-stamp">
            <img
              src="/assets/marko-logo-dark.png"
              alt="Logo MARKO-ART nguyên bản"
            />
          </div>
          <div
            className="hero-marker hero-marker--pink hero-seq-marker-1"
            aria-hidden="true"
          >
            <img src="/assets/products/marker-p04.png" alt="" />
          </div>
          <div
            className="hero-marker hero-marker--yellow hero-seq-marker-2"
            aria-hidden="true"
          >
            <img src="/assets/products/marker-y01.png" alt="" />
          </div>
          <div className="sticker hero-seq-badge">
            NEW
            <br />
            COLOR
            <br />
            DROP
          </div>
          <div className="vee-hero-wink hero-seq-vee" aria-hidden="true">
            <img
              src="/assets/vee-wink.png"
              alt=""
              className="vee-sticker-img vee-sticker-img--wink"
            />
          </div>
          <span className="scribble hero-seq-scribble">
            CREATE / PLAY / REPEAT
          </span>
        </div>
      </section>

      <section
        className="marquee hero-seq-marquee"
        aria-label="Thông điệp thương hiệu"
      >
        <div className="marquee-track">
          <span>
            DRAW BOLD • COLOR LOUD • MAKE IT YOURS • DRAW BOLD • COLOR LOUD •
            MAKE IT YOURS • DRAW BOLD • COLOR LOUD • MAKE IT YOURS •&nbsp;
          </span>
          <span aria-hidden="true">
            DRAW BOLD • COLOR LOUD • MAKE IT YOURS • DRAW BOLD • COLOR LOUD •
            MAKE IT YOURS • DRAW BOLD • COLOR LOUD • MAKE IT YOURS •&nbsp;
          </span>
        </div>
      </section>

      <section className="section categories">
        <SectionHead
          kicker="01 · Explore"
          title="Chọn công cụ. Bật ý tưởng."
          copy="Khám phá sản phẩm marker theo cách bạn sáng tạo — từ từng màu riêng đến bộ màu linh hoạt."
        />
        <div className="category-grid">
          <article className="category-card category-card--pink">
            <span className="index">01</span>
            <div>
              <p>Cho nét vẽ cá nhân</p>
              <h3>
                Marker
                <br />
                đơn màu
              </h3>
              <button onClick={() => go("products")}>
                Khám phá <Icon name="arrow" />
              </button>
            </div>
            <MarkerArt product={products[0]} large surface="dark" />
          </article>
          <article className="category-card category-card--cyan">
            <span className="index">02</span>
            <div>
              <p>Cho mọi bảng phối</p>
              <h3>
                Bộ marker
                <br />
                sáng tạo
              </h3>
              <button onClick={() => go("products")}>
                Khám phá <Icon name="arrow" />
              </button>
            </div>
            <MarkerArt product={products[2]} large />
          </article>
        </div>
      </section>

      <section className="color-lab">
        <div className="section color-lab-inner">
          <div className="color-copy">
            <p className="eyebrow light">02 · Find your colors</p>
            <h2>
              Mỗi màu là một
              <br />
              <em>chất riêng.</em>
            </h2>
            <p>
              Chạm vào phổ màu, đọc mã và tìm sắc độ hợp với ý tưởng tiếp theo
              của bạn.
            </p>
            <Button onClick={() => go("colors")} icon>
              Khám phá tất cả màu
            </Button>
          </div>
          <div className="color-wall">
            {swatches.slice(0, 10).map(([code, color], i) => (
              <button
                key={code}
                style={{ "--swatch": color } as React.CSSProperties}
                onClick={() => go("colors")}
              >
                <span>{code}</span>
                <b>{i === 0 ? "HOT PINK" : code}</b>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section home-featured-section">
        <div className="featured-head-with-vee">
          <SectionHead
            kicker="03 · Creative picks"
            title="Màu đang được chú ý."
            copy="Giá và mã sản phẩm trong bản mẫu chỉ mang tính minh họa."
            action={
              <button onClick={() => go("products")}>
                Xem tất cả <Icon name="arrow" />
              </button>
            }
          />
          <div className="vee-home-accent" aria-hidden="true">
            <img
              src="/assets/vee-pose-a.png"
              alt=""
              className="vee-sticker-img vee-sticker-img--float"
            />
          </div>
        </div>
        <div className="product-grid">
          {products.slice(0, 4).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              openProduct={openProduct}
              addToCart={addToCart}
            />
          ))}
        </div>
      </section>

      <section className="editorial">
        <div className="section">
          <SectionHead
            light
            kicker="04 · Made with MARKO-ART"
            title="Từ nét vẽ thành tuyên ngôn."
            copy="Một góc cảm hứng cho sketch, character art và mọi thử nghiệm màu sắc."
            action={
              <button
                type="button"
                className="editorial-link-btn"
                onClick={() => go("gallery")}
              >
                Mở thư viện Cảm hứng <Icon name="arrow" />
              </button>
            }
          />
          <div className="gallery gallery--with-poster">
            <figure className="gallery-main">
              <img
                src="https://images.unsplash.com/photo-1715634091309-3a7bf0260ce1?auto=format&fit=crop&w=1200&q=85"
                alt="Nghệ sĩ đang vẽ trên giấy"
              />
              <figcaption>STUDIO NOTES / 01</figcaption>
            </figure>
            <div className="editorial-side-stack">
              <figure>
                <img
                  src="https://images.unsplash.com/photo-1553133426-e83f4efc72ec?auto=format&fit=crop&w=700&q=85"
                  alt="Bút màu trong không gian sáng tạo"
                />
                <figcaption>COLOR STUDY / 02</figcaption>
              </figure>
              <div className="gallery-quote">
                “Đừng tô cho đúng.
                <br />
                <em>Hãy tô cho thật bạn.</em>”
              </div>
            </div>
            <div className="poster-spotlight-wrap">
              <PosterSpotlightCard
                compact
                badgeText="SPOTLIGHT POSTER"
                onOpenLightbox={openPosterLightbox}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section vee-section">
        <div className="vee-image">
          <img
            src="/assets/vee-sheet.jpg"
            alt="Bảng thiết kế mascot Vee nguyên bản"
          />
        </div>
        <div className="vee-copy">
          <p className="eyebrow">05 · Meet Vee</p>
          <h2>
            Xin chào,
            <br />
            mình là <em>Vee!</em>
          </h2>
          <p>
            Người bạn đồng hành của Creative Color Lab — luôn sẵn sàng chỉ bạn
            đến màu sắc và công cụ phù hợp.
          </p>
          <Button kind="dark" onClick={() => go("about")} icon>
            Gặp gỡ Vee
          </Button>
        </div>
      </section>
    </>
  )
}

function SectionHead({
  kicker,
  title,
  copy,
  action,
  light = false,
}: {
  kicker: string
  title: string
  copy: string
  action?: React.ReactNode
  light?: boolean
}) {
  return (
    <div className={`section-head ${light ? "section-head--light" : ""}`}>
      <div>
        <p className="eyebrow">{kicker}</p>
        <h2>{title}</h2>
      </div>
      <p>{copy}</p>
      {action}
    </div>
  )
}

function ProductCard({
  product,
  openProduct,
  addToCart,
  staggerIndex = 0,
}: {
  product: Product
  openProduct: (p: Product) => void
  addToCart: (q?: number, variant?: Product) => void
  staggerIndex?: number
}) {
  const [justAdded, setJustAdded] = useState(false)
  const timerRef = useRef<number | null>(null)

  const handleQuickAdd = () => {
    addToCart(1, product)
    if (timerRef.current) window.clearTimeout(timerRef.current)
    setJustAdded(true)
    timerRef.current = window.setTimeout(() => setJustAdded(false), 1100)
  }

  return (
    <article
      className="product-card filter-item-enter"
      style={
        {
          "--item-delay": `${Math.min(staggerIndex, 6) * 24}ms`,
        } as React.CSSProperties
      }
    >
      <button
        className="product-image"
        onClick={() => openProduct(product)}
        aria-label={`Xem ${product.name}`}
      >
        <MarkerArt product={product} />
        {product.tag && <span className="tag">{product.tag}</span>}
        <span className="wishlist">
          <Icon name="heart" />
        </span>
      </button>
      <div className="product-info">
        <button onClick={() => openProduct(product)}>
          <h3>{product.name}</h3>
          <p>{product.meta}</p>
        </button>
        <div className="product-price-row">
          <b>{money(product.price)}</b>
        </div>
        <div className="product-card-actions">
          <button
            type="button"
            className={`quick-add ${justAdded ? "is-added" : ""}`}
            onClick={handleQuickAdd}
            aria-label={`Thêm ${product.name} vào giỏ`}
          >
            {justAdded ? (
              <span>✓ Đã thêm</span>
            ) : (
              <>
                <Icon name="plus" />
                <span>Thêm vào giỏ</span>
              </>
            )}
          </button>
          <button
            type="button"
            className="buy-now-card"
            onClick={() => openProduct(product)}
          >
            Mua ngay
          </button>
        </div>
      </div>
    </article>
  )
}

function Products({
  search,
  setSearch,
  openProduct,
  addToCart,
  go,
}: {
  search: string
  setSearch: (s: string) => void
  openProduct: (p: Product) => void
  addToCart: (q?: number, variant?: Product) => void
  go: (page: Page) => void
}) {
  const [active, setActive] = useState("Tất cả")
  const [setSize, setSetSize] = useState("Tất cả")
  const [nib, setNib] = useState("Tất cả")
  const [theme, setTheme] = useState("Tất cả")
  const [filterOpen, setFilterOpen] = useState(false)
  const filtered = products.filter((p) => {
    const matchesSearch = `${p.name} ${p.meta} ${p.theme}`
      .toLowerCase()
      .includes(search.toLowerCase())
    const matchesKind =
      active === "Tất cả" ||
      (active === "Bút lẻ" && p.kind === "single") ||
      (active === "Bộ / Set màu" && p.kind === "set")
    const matchesSize = setSize === "Tất cả" || p.size === Number(setSize)
    const matchesNib = nib === "Tất cả" || p.nib.includes(nib)
    const matchesTheme = theme === "Tất cả" || p.theme === theme
    return (
      matchesSearch && matchesKind && matchesSize && matchesNib && matchesTheme
    )
  })
  return (
    <div className="page">
      <section className="page-hero">
        <div className="hero-backdrop hero-backdrop--products" aria-hidden="true" />
        <div className="page-hero-inner">
          <div className="page-hero-copy">
            <p className="page-hero-breadcrumb hero-seq-eyebrow">
              <button type="button" onClick={() => go("home")}>
                Trang chủ
              </button>{" "}
              / Sản phẩm
            </p>
            <h1 className="hero-seq-headline">
              <span className="hero-line-mask">
                <span
                  className="hero-line-inner"
                  style={{ "--line-idx": 0 } as React.CSSProperties}
                >
                  Chọn màu.
                </span>
              </span>
              <span className="hero-line-mask">
                <span
                  className="hero-line-inner"
                  style={{ "--line-idx": 1 } as React.CSSProperties}
                >
                  <em className="hero-kinetic-word">Vẽ chất riêng.</em>
                </span>
              </span>
            </h1>
            <span className="page-hero-sub hero-seq-sub">
              Dữ liệu trong bản mẫu được dùng để minh họa trải nghiệm khám phá
              sản phẩm.
            </span>
          </div>
        </div>
        <div
          className="vee-corner-sticker vee-corner-sticker--products hero-seq-vee"
          aria-hidden="true"
        >
          <img
            src="/assets/vee-pose-b.png"
            alt=""
            className="vee-sticker-img"
          />
        </div>
      </section>
      <div className="section listing">
        <aside className={`filters ${filterOpen ? "filters--open" : ""}`}>
          <div className="search-box">
            <Icon name="search" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm sản phẩm, mã màu..."
              aria-label="Tìm sản phẩm"
            />
          </div>
          <h3>Dòng sản phẩm</h3>
          {["Tất cả", "Bút lẻ", "Bộ / Set màu"].map((item) => (
            <button
              key={item}
              className={active === item ? "selected" : ""}
              onClick={() => setActive(item)}
            >
              <span>{item}</span>
              <b>{item === "Tất cả" ? 6 : item === "Bút lẻ" ? 1 : 5}</b>
            </button>
          ))}
          <h3>Số lượng màu</h3>
          <div className="filter-chips">
            {["Tất cả", "12", "24", "36", "72"].map((item) => (
              <button
                key={item}
                className={setSize === item ? "selected" : ""}
                onClick={() => setSetSize(item)}
              >
                {item === "Tất cả" ? item : `${item} màu`}
              </button>
            ))}
          </div>
          <h3>Loại đầu bút</h3>
          <div className="filter-chips">
            {["Tất cả", "Brush", "Chisel"].map((item) => (
              <button
                key={item}
                className={nib === item ? "selected" : ""}
                onClick={() => setNib(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <h3>Chủ đề màu</h3>
          <div className="filter-chips">
            {["Tất cả", "Basic", "Pastel", "Manga", "Master", "Creative"].map(
              (item) => (
                <button
                  key={item}
                  className={theme === item ? "selected" : ""}
                  onClick={() => setTheme(item)}
                >
                  {item}
                </button>
              ),
            )}
          </div>
          <button
            className="clear-filters"
            onClick={() => {
              setActive("Tất cả")
              setSetSize("Tất cả")
              setNib("Tất cả")
              setTheme("Tất cả")
              setSearch("")
            }}
          >
            Xóa bộ lọc
          </button>
        </aside>
        <div className="listing-main">
          <div className="list-toolbar">
            <div>
              <b>{filtered.length} sản phẩm</b>
              <button
                className="mobile-filter"
                onClick={() => setFilterOpen(!filterOpen)}
              >
                {filterOpen ? "Đóng bộ lọc ×" : "Bộ lọc +"}
              </button>
            </div>
            <button className="compare-link" onClick={() => go("compare")}>
              So sánh 3 sản phẩm
            </button>
            <select aria-label="Sắp xếp">
              <option>Mới nhất</option>
              <option>Giá thấp đến cao</option>
              <option>Giá cao đến thấp</option>
            </select>
          </div>
          <div className="product-grid">
            {filtered.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                openProduct={openProduct}
                addToCart={addToCart}
                staggerIndex={index}
              />
            ))}
          </div>
          {!filtered.length && (
            <div className="catalog-empty">
              <h3>Chưa tìm thấy sản phẩm phù hợp.</h3>
              <p>Hãy thử thay đổi số lượng màu, đầu bút hoặc chủ đề.</p>
              <Button
                onClick={() => {
                  setActive("Tất cả")
                  setSetSize("Tất cả")
                  setNib("Tất cả")
                  setTheme("Tất cả")
                  setSearch("")
                }}
              >
                Xóa bộ lọc
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Detail({
  product,
  qty,
  setQty,
  addToCart,
  buyNow,
  go,
  isFavorite,
  toggleFavorite,
}: {
  product: Product
  qty: number
  setQty: (n: number) => void
  addToCart: (
    n?: number,
    variant?: Product,
    options?: AddToCartOptions,
  ) => void
  buyNow: (
    product: Product,
    purchaseQty?: number,
    options?: AddToCartOptions,
  ) => void
  go: (p: Page) => void
  isFavorite: boolean
  toggleFavorite: () => void
}) {
  const initialColor = Math.max(
    0,
    swatches.findIndex(
      (swatch) => swatch[1].toLowerCase() === product.color.toLowerCase(),
    ),
  )
  const [chosenColor, setChosenColor] = useState(initialColor)
  const [activeMedia, setActiveMedia] = useState<0 | 1 | 2>(0)
  const [openSpecs, setOpenSpecs] = useState<number[]>([0])
  const [detailAdded, setDetailAdded] = useState(false)
  const detailAddedTimer = useRef<number | null>(null)
  useEffect(() => {
    setChosenColor(initialColor)
    setActiveMedia(0)
    setOpenSpecs([0])
    setDetailAdded(false)
  }, [initialColor, product.id])

  const chosenSwatch = swatches[chosenColor]
  const setCode = product.size ? `SET-${product.size}` : "COMBO-LAB"
  const displayProduct: Product =
    product.kind === "single"
      ? {
          ...product,
          color: chosenSwatch[1],
          accent: chosenSwatch[1],
          meta: `Mã màu minh họa · ${chosenSwatch[0]}`,
        }
      : chosenColor !== initialColor
        ? {
            ...product,
            color: chosenSwatch[1],
            accent: chosenSwatch[1],
          }
      : product
  const variantOptions: AddToCartOptions | undefined =
    product.kind === "single"
      ? {
          variantColorOrType: `${chosenSwatch[2]}-${chosenSwatch[0]}`,
          variantSubtitle: `Marker đơn — ${chosenSwatch[2]}`,
          skuCode: `Mã minh họa: ${chosenSwatch[0]}`,
        }
      : chosenColor !== initialColor
        ? {
            variantColorOrType: `${product.theme}-${setCode}-${chosenSwatch[0]}`,
            variantSubtitle: `${product.size ? `Bộ ${product.size} màu` : "Combo chủ đề"} — ${product.theme} · Tông ${chosenSwatch[2]} (${chosenSwatch[0]})`,
            skuCode: `Mã minh họa: ${setCode} · ${chosenSwatch[0]}`,
          }
      : undefined

  const subtitleText =
    product.kind === "single"
      ? `Marker đơn — ${chosenSwatch[2]} · Mã minh họa: ${chosenSwatch[0]}`
      : `${product.size ? `Bộ ${product.size} màu` : "Combo chủ đề"} — ${product.theme} · Mã minh họa: ${setCode} (${chosenSwatch[0]})`

  const selectedSwatchLabel =
    product.kind === "single"
      ? `Marker đơn — ${chosenSwatch[2]} (${chosenSwatch[0]} · ${chosenSwatch[1]})`
      : `${product.theme} — ${chosenSwatch[2]} (${chosenSwatch[0]} · ${chosenSwatch[1]})`

  const specItems = [
    {
      title: "Mô tả sản phẩm",
      body: "Thiết kế marker trực quan giúp bạn nhận diện màu nhanh. Nội dung đang là dữ liệu mẫu, không đại diện cho thông số kỹ thuật đã xác minh.",
    },
    {
      title: "Loại đầu bút",
      body: `Cấu hình đầu ngòi ${product.nib} hỗ trợ chuyển nét linh hoạt từ mảng màu lớn đến chi tiết viền mảnh. Thông số chính thức sẽ được cập nhật khi xác minh.`,
    },
    {
      title: "Hướng dẫn sử dụng",
      body: "Đậy nắp đến khi nghe tiếng Click ngay sau khi sử dụng, đặt bút nằm ngang nơi thoáng mát và thử màu trên giấy định lượng từ 160gsm trở lên.",
    },
  ]

  const toggleSpec = (idx: number) => {
    setOpenSpecs((current) =>
      current.includes(idx)
        ? current.filter((item) => item !== idx)
        : [...current, idx],
    )
  }

  const handleDetailAddToCart = () => {
    addToCart(qty, displayProduct, variantOptions)
    if (detailAddedTimer.current) window.clearTimeout(detailAddedTimer.current)
    setDetailAdded(true)
    detailAddedTimer.current = window.setTimeout(
      () => setDetailAdded(false),
      1100,
    )
  }

  return (
    <div className="page detail-page">
      <div className="section breadcrumb hero-seq-eyebrow">
        <button
          type="button"
          className="detail-back-btn"
          onClick={() => go("products")}
        >
          <span aria-hidden="true">←</span> Quay lại
        </button>
        <span className="breadcrumb-trail">
          Trang chủ / Sản phẩm / <b>{product.name}</b>
        </span>
      </div>
      <section className="section detail">
        <div className="detail-gallery hero-seq-gallery">
          <div className="detail-main">
            <span className="tag">Dữ liệu minh họa</span>
            <div
              key={`${product.id}-${chosenColor}-${activeMedia}`}
              className="detail-preview-stage"
            >
              {activeMedia === 0 && (
                <MarkerArt product={displayProduct} large />
              )}
              {activeMedia === 1 && (
                <div
                  className="detail-stage-nib"
                  style={
                    {
                      "--preview-ink": chosenSwatch[1],
                    } as React.CSSProperties
                  }
                >
                  <div className="detail-nib-pair">
                    <div className="detail-nib-unit">
                      <span className="detail-nib-tip detail-nib-tip--brush" />
                      <span className="detail-nib-collar" />
                      <small>Brush Nib</small>
                    </div>
                    <div className="detail-nib-unit">
                      <span className="detail-nib-tip detail-nib-tip--chisel" />
                      <span className="detail-nib-collar" />
                      <small>Chisel Nib</small>
                    </div>
                  </div>
                  <p className="detail-stage-caption">
                    Cận cảnh đầu ngòi {product.nib} · {chosenSwatch[0]}
                  </p>
                </div>
              )}
              {activeMedia === 2 && (
                <div
                  className="detail-stage-stroke"
                  style={
                    {
                      "--preview-ink": chosenSwatch[1],
                    } as React.CSSProperties
                  }
                >
                  <div className="detail-stroke-canvas">
                    <span className="detail-stroke-band detail-stroke-band--bold" />
                    <span className="detail-stroke-band detail-stroke-band--fine" />
                  </div>
                  <p className="detail-stage-caption">
                    Mẫu nét mực minh họa · {chosenSwatch[2]} ({chosenSwatch[0]}{" "}
                    · {chosenSwatch[1]})
                  </p>
                </div>
              )}
            </div>
          </div>
          <div className="detail-thumbs">
            <button
              type="button"
              className={activeMedia === 0 ? "selected" : ""}
              aria-label="Xem toàn bộ thân bút"
              onClick={() => setActiveMedia(0)}
            >
              <MarkerArt product={displayProduct} />
            </button>
            <button
              type="button"
              className={activeMedia === 1 ? "selected" : ""}
              aria-label="Xem cận cảnh đầu ngòi"
              onClick={() => setActiveMedia(1)}
            >
              <span
                className="tip-demo"
                style={{ background: chosenSwatch[1] }}
              />
            </button>
            <button
              type="button"
              className={activeMedia === 2 ? "selected" : ""}
              aria-label="Xem mẫu nét mực"
              onClick={() => setActiveMedia(2)}
            >
              <span
                className="stroke-demo"
                style={{ background: chosenSwatch[1] }}
              />
            </button>
          </div>
        </div>
        <div className="detail-copy">
          <p className="eyebrow hero-seq-eyebrow">Creative Color Lab</p>
          <h1 className="hero-seq-title">{product.name}</h1>
          <div className="hero-seq-sub">
            <p className="product-code">{subtitleText}</p>
            <div className="detail-price">{money(product.price)}</div>
            <p className="detail-description">
              Sản phẩm minh họa cho trải nghiệm website MARKO-ART. Thông tin kỹ
              thuật chính thức sẽ được cập nhật theo dữ liệu thương hiệu.
            </p>
            <hr />
          </div>
          <div className="hero-seq-ctas">
            <div className="detail-field-head">
              <span>Chọn màu bút</span>
              <b>{selectedSwatchLabel}</b>
            </div>
            <div className="select-colors select-colors--full">
              {swatches.map((swatch, index) => (
                <button
                  key={swatch[0]}
                  type="button"
                  className={chosenColor === index ? "selected" : ""}
                  style={{ background: swatch[1] }}
                  aria-label={`${swatch[0]} — ${swatch[2]} — ${swatch[1]}`}
                  title={`${swatch[0]} · ${swatch[2]}`}
                  onClick={() => setChosenColor(index)}
                >
                  <span>{swatch[0]}</span>
                </button>
              ))}
            </div>
            <p className="swatch-help">
              Mỗi mã màu/tùy chọn khác nhau sẽ tự động tách thành dòng riêng
              trong giỏ hàng; cùng mã màu & giá sẽ được gộp cộng dồn số lượng.
            </p>
          </div>
          <div className="hero-seq-tags">
            <label>Số lượng</label>
            <div className="buy-row">
              <div className="quantity">
                <button
                  type="button"
                  aria-label="Giảm số lượng"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                >
                  <Icon name="minus" />
                </button>
                <b key={qty} className="qty-pop-num">
                  {qty}
                </b>
                <button
                  type="button"
                  aria-label="Tăng số lượng"
                  onClick={() => setQty(qty + 1)}
                >
                  <Icon name="plus" />
                </button>
              </div>
              <Button
                className={detailAdded ? "btn--added-flash" : ""}
                onClick={handleDetailAddToCart}
              >
                {detailAdded
                  ? "✓ Đã thêm"
                  : `Thêm vào giỏ · ${money(product.price * qty)}`}
              </Button>
              <Button
                kind="dark"
                onClick={() => buyNow(displayProduct, qty, variantOptions)}
              >
                Mua ngay
              </Button>
            </div>
            <button
              type="button"
              className={`favorite-action ${isFavorite ? "is-saved" : ""}`}
              onClick={toggleFavorite}
            >
              <Icon name="heart" />
              {isFavorite ? "Đã lưu trong yêu thích" : "Lưu vào yêu thích"}
            </button>
            <div className="detail-notes">
              <span>✓ Thanh toán mô phỏng</span>
              <span>✓ Thông tin sản phẩm minh họa</span>
            </div>
          </div>
        </div>
      </section>
      <section className="section specs">
        <div>
          <p className="eyebrow">Thông tin</p>
          <h2>
            Sẵn sàng cho
            <br />ý tưởng tiếp theo.
          </h2>
        </div>
        <div className="specs-accordion">
          {specItems.map((spec, idx) => {
            const isOpen = openSpecs.includes(idx)
            return (
              <div
                key={spec.title}
                className={`spec-accordion-item ${isOpen ? "open" : ""}`}
              >
                <button
                  type="button"
                  className="spec-accordion-trigger"
                  aria-expanded={isOpen}
                  onClick={() => toggleSpec(idx)}
                >
                  <b>{spec.title}</b>
                  <span
                    className={`spec-accordion-icon ${isOpen ? "is-open" : ""}`}
                    aria-hidden="true"
                  >
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                <div className="accordion-collapse" aria-hidden={!isOpen}>
                  <div className="accordion-collapse-inner">
                    <p className="spec-accordion-body">{spec.body}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>
      <div className="mobile-sticky">
        <b>{money(product.price * qty)}</b>
        <Button
          className={detailAdded ? "btn--added-flash" : ""}
          onClick={handleDetailAddToCart}
        >
          {detailAdded ? "✓ Đã thêm" : "Thêm vào giỏ"}
        </Button>
      </div>
    </div>
  )
}

function Colors({
  selected,
  setSelected,
  family,
  setFamily,
  notify,
  go,
  savedColors,
  setSavedColors,
  addToCart,
}: {
  selected: number
  setSelected: (n: number) => void
  family: string
  setFamily: (s: string) => void
  notify: (s: string) => void
  go: (p: Page) => void
  savedColors: string[]
  setSavedColors: (colors: string[]) => void
  addToCart: (
    qty?: number,
    variant?: Product,
    options?: AddToCartOptions,
  ) => void
}) {
  const [colorQuery, setColorQuery] = useState("")
  const [copiedHex, setCopiedHex] = useState(false)
  const copyTimerRef = useRef<number | null>(null)

  const safeIndex =
    selected >= 0 && selected < colorCatalog.length ? selected : 0
  const current = colorCatalog[safeIndex]
  const pairedColor =
    colorCatalog.find((c) => c.code === current.pairWith) ?? colorCatalog[0]

  const visible = colorCatalog.filter((entry) => {
    const matchesFamily = family === "Tất cả" || entry.family === family
    const q = colorQuery.trim().toLowerCase()
    const matchesQuery =
      !q ||
      entry.code.toLowerCase().includes(q) ||
      entry.hex.toLowerCase().includes(q) ||
      entry.name.toLowerCase().includes(q) ||
      entry.family.toLowerCase().includes(q)
    return matchesFamily && matchesQuery
  })

  return (
    <div className="page colors-page">
      <section className="color-page-hero">
        <div className="hero-backdrop" aria-hidden="true" />
        <div className="section color-page-hero-inner">
          <div className="color-page-hero-copy">
            <p className="eyebrow light hero-seq-eyebrow">
              Color code explorer
            </p>
            <h1 className="hero-seq-headline">
              <span className="hero-line-mask">
                <span
                  className="hero-line-inner"
                  style={{ "--line-idx": 0 } as React.CSSProperties}
                >
                  TÌM MÀU
                </span>
              </span>
              <span className="hero-line-mask">
                <span
                  className="hero-line-inner"
                  style={{ "--line-idx": 1 } as React.CSSProperties}
                >
                  <em className="hero-kinetic-word">ĐÚNG CHẤT.</em>
                </span>
              </span>
            </h1>
            <p className="hero-seq-sub">
              Khám phá bảng màu minh họa, đọc mã nhanh và lưu sắc độ cho ý tưởng
              của bạn.
            </p>
          </div>
        </div>
        <div
          className="vee-corner-sticker vee-corner-sticker--colors hero-seq-vee"
          aria-hidden="true"
        >
          <img
            src="/assets/vee-pose-c.png"
            alt=""
            className="vee-sticker-img"
          />
        </div>
      </section>
      <section className="section color-explorer">
        <div className="color-tools hero-seq-bar">
          <div className="search-box">
            <Icon name="search" />
            <input
              value={colorQuery}
              onChange={(event) => setColorQuery(event.target.value)}
              placeholder="Tìm mã màu, ví dụ P-01"
              aria-label="Tìm mã màu"
            />
            {colorQuery && (
              <button
                type="button"
                className="faq-clear-btn"
                onClick={() => setColorQuery("")}
              >
                Xóa
              </button>
            )}
          </div>
          <div className="chips">
            {[
              "Tất cả",
              "Hồng",
              "Đỏ",
              "Cam",
              "Vàng",
              "Xanh lá",
              "Xanh",
              "Tím",
              "Trung tính",
            ].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFamily(item)}
                className={family === item ? "selected" : ""}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="explorer-layout">
          <div className="swatch-grid">
            {visible.map((entry, idx) => {
              const index = colorCatalog.findIndex((x) => x.code === entry.code)
              return (
                <button
                  key={entry.code}
                  type="button"
                  onClick={() => setSelected(index)}
                  className={`filter-item-enter ${safeIndex === index ? "selected" : ""}`}
                  style={
                    {
                      "--item-delay": `${Math.min(idx, 8) * 16}ms`,
                    } as React.CSSProperties
                  }
                >
                  <span
                    className="swatch-color-tile"
                    style={{ background: entry.hex }}
                  />
                  <b>{entry.code}</b>
                  <small>{entry.name}</small>
                </button>
              )
            })}
            {!visible.length && (
              <div className="catalog-empty">
                <h3>Chưa tìm thấy mã màu khớp từ khóa.</h3>
                <p>
                  Hãy thử chọn nhóm màu Tất cả hoặc nhập mã như P-01, G-03,
                  C-01.
                </p>
                <Button
                  onClick={() => {
                    setFamily("Tất cả")
                    setColorQuery("")
                  }}
                >
                  Xem tất cả 36 màu
                </Button>
              </div>
            )}
          </div>
          <aside className="selected-color">
            <div key={current.code} className="selected-color-stage">
              <div
                className="selected-color-block"
                style={{ background: current.hex }}
              >
                <span>ĐANG CHỌN</span>
              </div>
              <p>
                {current.family} · {current.name}
              </p>
              <h2>{current.code}</h2>
              <b>{current.hex}</b>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(current.hex)
                if (copyTimerRef.current) {
                  window.clearTimeout(copyTimerRef.current)
                }
                setCopiedHex(true)
                copyTimerRef.current = window.setTimeout(
                  () => setCopiedHex(false),
                  1400,
                )
                notify(`Đã sao chép mã HEX ${current.hex}`)
              }}
            >
              <Icon name="copy" />{" "}
              {copiedHex ? `✓ Đã sao chép ${current.hex}` : "Sao chép mã HEX"}
            </button>
            <button
              type="button"
              onClick={() => {
                const code = current.code
                setSavedColors(
                  savedColors.includes(code)
                    ? savedColors.filter((item) => item !== code)
                    : [...savedColors, code],
                )
                notify(
                  savedColors.includes(code)
                    ? `Đã xóa ${code} khỏi màu yêu thích`
                    : `Đã lưu màu ${code} (${current.name})`,
                )
              }}
            >
              <Icon name="heart" />{" "}
              {savedColors.includes(current.code)
                ? "Đã lưu màu"
                : "Lưu màu yêu thích"}
            </button>
            <button
              type="button"
              onClick={() =>
                addToCart(
                  1,
                  {
                    ...products[0],
                    color: current.hex,
                    accent: current.hex,
                    meta: `Mã màu minh họa · ${current.code}`,
                  },
                  {
                    variantColorOrType: `${current.name}-${current.code}`,
                    variantSubtitle: `Marker đơn — ${current.name}`,
                    skuCode: `Mã minh họa: ${current.code}`,
                  },
                )
              }
            >
              <Icon name="plus" /> + Thêm Marker đơn ({current.code}) vào giỏ
            </button>
            <Button onClick={() => go("products")} icon>
              Tìm sản phẩm cùng màu
            </Button>
            <div className="vee-tip-callout">
              <div className="vee-tip-copy">
                <span>Mẹo chọn màu từ Vee</span>
                <p>
                  Phối <b>{current.code}</b> ({current.name}) cùng mã hài hòa{" "}
                  <button
                    type="button"
                    className="vee-pair-chip"
                    onClick={() => {
                      const pairIdx = colorCatalog.findIndex(
                        (c) => c.code === pairedColor.code,
                      )
                      if (pairIdx >= 0) setSelected(pairIdx)
                    }}
                  >
                    {pairedColor.code} · {pairedColor.name}
                  </button>{" "}
                  khi mực còn ẩm để chuyển sắc mượt không vệt!
                </p>
              </div>
              <img
                src="/assets/vee-wink.png"
                alt=""
                aria-hidden="true"
                className="vee-tip-sticker"
              />
            </div>
            <small>
              * Bảng màu và mã màu đang là dữ liệu minh họa, chưa phải cơ sở dữ
              liệu sản phẩm chính thức.
            </small>
          </aside>
        </div>
      </section>
    </div>
  )
}

function Cart({
  items,
  updateItemQty,
  removeItem,
  addToCart,
  onProceedCheckout,
  coupon,
  setCoupon,
  couponState,
  setCouponState,
  go,
}: {
  items: CartItem[]
  updateItemQty: (cartKey: string, nextQty: number) => void
  removeItem: (cartKey: string) => void
  addToCart: (
    qty?: number,
    variant?: Product,
    options?: AddToCartOptions,
  ) => void
  onProceedCheckout: () => void
  coupon: string
  setCoupon: (coupon: string) => void
  couponState: CartCouponState
  setCouponState: (state: CartCouponState) => void
  go: (p: Page) => void
}) {
  const [removingKey, setRemovingKey] = useState<string | null>(null)

  const handleSmoothRemove = (cartKey: string) => {
    setRemovingKey(cartKey)
    window.setTimeout(() => {
      removeItem(cartKey)
      setRemovingKey((curr) => (curr === cartKey ? null : curr))
    }, 380)
  }

  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  )
  const discount = couponState === "applied" ? subtotal * 0.1 : 0
  const finalTotal = subtotal - discount

  const quickDemoVariants = [
    {
      label: "+ Marker đơn — Hồng (P-01)",
      product: { ...products[0], color: "#F83F91", accent: "#F83F91" },
      options: {
        variantColorOrType: "Hồng-P-01",
        variantSubtitle: "Marker đơn — Hồng",
        skuCode: "Mã minh họa: P-01",
      },
    },
    {
      label: "+ Marker đơn — Xanh (C-02)",
      product: { ...products[0], color: "#22BFE5", accent: "#22BFE5" },
      options: {
        variantColorOrType: "Xanh-C-02",
        variantSubtitle: "Marker đơn — Xanh",
        skuCode: "Mã minh họa: C-02",
      },
    },
    {
      label: "+ Marker đơn — Tím (V-01)",
      product: { ...products[0], color: "#7540F5", accent: "#7540F5" },
      options: {
        variantColorOrType: "Tím-V-01",
        variantSubtitle: "Marker đơn — Tím",
        skuCode: "Mã minh họa: V-01",
      },
    },
    {
      label: "+ Set 12 Basic Colors",
      product: products[1],
      options: undefined,
    },
  ]

  if (!items.length)
    return (
      <div className="empty-state">
        <div className="empty-art">
          <Icon name="bag" />
        </div>
        <p className="eyebrow">Giỏ hàng</p>
        <h1>
          Chưa có màu nào
          <br />
          trong giỏ.
        </h1>
        <p>
          Khám phá Creative Color Lab và chọn công cụ cho ý tưởng tiếp theo.
        </p>
        <div className="cart-quick-picks">
          <span>Thêm nhanh để kiểm thử gộp / tách dòng giỏ hàng:</span>
          <div className="chips">
            {quickDemoVariants.map((entry) => (
              <button
                key={entry.label}
                onClick={() => addToCart(1, entry.product, entry.options)}
              >
                {entry.label}
              </button>
            ))}
          </div>
        </div>
        <Button onClick={() => go("products")} icon>
          Khám phá sản phẩm
        </Button>
      </div>
    )
  return (
    <div className="page cart-page">
      <section className="section cart-head">
        <p className="eyebrow">Your bag</p>
        <div className="cart-head-bar">
          <h1>
            Giỏ hàng <sup>{totalQty}</sup>
          </h1>
          <span className="cart-line-count">
            {items.length} dòng sản phẩm riêng biệt
          </span>
        </div>
        <div className="cart-quick-picks cart-quick-picks--inline">
          <span>Thêm nhanh biến thể để kiểm thử logic giỏ hàng:</span>
          <div className="chips">
            {quickDemoVariants.map((entry) => (
              <button
                key={entry.label}
                type="button"
                onClick={() => addToCart(1, entry.product, entry.options)}
              >
                {entry.label}
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="section cart-layout">
        <div className="cart-items">
          <div className="cart-rows-list">
            {items.map((item) => (
              <div
                className={`cart-row ${removingKey === item.cartKey ? "is-removing" : ""}`}
                key={item.cartKey}
              >
                <div className="cart-image">
                  <MarkerArt product={item.product} />
                </div>
                <div className="cart-product">
                  <span className="cart-key-badge" title={`Key: ${item.cartKey}`}>
                    {item.skuCode}
                  </span>
                  <h3>{item.title}</h3>
                  <p className="cart-variant-subtitle">{item.variantSubtitle}</p>
                  <p className="cart-unit-price">
                    Đơn giá: <b>{money(item.price)}</b>
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSmoothRemove(item.cartKey)}
                  >
                    Xóa sản phẩm
                  </button>
                </div>
                <div className="quantity" aria-label={`Số lượng cho ${item.variantSubtitle}`}>
                  <button
                    type="button"
                    aria-label="Giảm số lượng"
                    onClick={() =>
                      item.quantity === 1
                        ? handleSmoothRemove(item.cartKey)
                        : updateItemQty(item.cartKey, item.quantity - 1)
                    }
                  >
                    <Icon name="minus" />
                  </button>
                  <b key={item.quantity} className="qty-pop-num">
                    {item.quantity}
                  </b>
                  <button
                    type="button"
                    aria-label="Tăng số lượng"
                    onClick={() =>
                      updateItemQty(item.cartKey, item.quantity + 1)
                    }
                  >
                    <Icon name="plus" />
                  </button>
                </div>
                <b className="line-price">
                  {money(item.price * item.quantity)}
                </b>
              </div>
            ))}
          </div>
          <form
            className={`coupon-box coupon-box--${couponState}`}
            onSubmit={(event) => {
              event.preventDefault()
              const normalized = coupon.trim().toUpperCase()
              setCouponState(
                normalized === "COLOR10" || normalized === "COLORFULL"
                  ? "applied"
                  : "invalid",
              )
            }}
          >
            <label>
              Mã ưu đãi mẫu
              <span>
                <input
                  value={coupon}
                  onChange={(event) =>
                    setCoupon(event.target.value.toUpperCase())
                  }
                  placeholder="Thử COLOR10 · nhập mã tại đây"
                  autoCapitalize="characters"
                  spellCheck={false}
                />
                <button type="submit">Áp dụng</button>
              </span>
            </label>
            {couponState === "invalid" && (
              <small className="error-text">vui lòng nhập lại</small>
            )}
            {couponState === "applied" && (
              <small className="success-text">Đã áp dụng ưu đãi mẫu 10%.</small>
            )}
          </form>
          <Button kind="ghost" onClick={() => go("products")}>
            ← Tiếp tục mua sắm
          </Button>
        </div>
        <aside className="summary">
          <p className="eyebrow">Tóm tắt đơn</p>
          <div>
            <span>Số dòng sản phẩm</span>
            <b>{items.length} dòng ({totalQty} sản phẩm)</b>
          </div>
          <div>
            <span>Tạm tính</span>
            <b>{money(subtotal)}</b>
          </div>
          <div>
            <span>Phí giao hàng</span>
            <b>Tính ở bước sau</b>
          </div>
          {couponState === "applied" && (
            <div className="discount-row-pulse">
              <span>Ưu đãi mẫu</span>
              <b>−{money(discount)}</b>
            </div>
          )}
          <hr />
          <div className="total">
            <span>Tổng dự kiến</span>
            <b>{money(finalTotal)}</b>
          </div>
          <small>
            Đây là trải nghiệm checkout mô phỏng. Không có giao dịch thật.
          </small>
          <Button onClick={onProceedCheckout} icon>
            Tiến hành thanh toán
          </Button>
        </aside>
      </section>
    </div>
  )
}

function Checkout({
  checkoutMode,
  cartItems,
  buyNowItem,
  fallbackItems,
  onPlaceOrder,
  onViewOrder,
  done,
  setDone,
  go,
}: {
  checkoutMode: CheckoutMode
  cartItems: CartItem[]
  buyNowItem: CartItem | null
  fallbackItems: CartItem[]
  onPlaceOrder: (rows: CartItem[]) => void
  onViewOrder: () => void
  done: boolean
  setDone: (b: boolean) => void
  go: (p: Page) => void
}) {
  const [step, setStep] = useState(1)
  const checkoutRows: CartItem[] =
    checkoutMode === "buy_now"
      ? buyNowItem
        ? [buyNowItem]
        : fallbackItems
      : cartItems.length
        ? cartItems
        : fallbackItems
  const checkoutTotal = checkoutRows.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  )
  if (done)
    return (
      <div className="success-state">
        <div className="confetti-burst" aria-hidden="true">
          <i className="confetti-dot confetti-dot--1" />
          <i className="confetti-dot confetti-dot--2" />
          <i className="confetti-dot confetti-dot--3" />
          <i className="confetti-dot confetti-dot--4" />
          <i className="confetti-dot confetti-dot--5" />
          <i className="confetti-dot confetti-dot--6" />
        </div>
        <img
          src="/assets/marko-logo-light.png"
          alt="MARKO-ART"
          className="light-card-logo"
        />
        <div className="success-hero-pair">
          <span className="success-badge-pop">✓</span>
          <div className="vee-celebrate-sticker" aria-hidden="true">
            <img
              src="/assets/vee-wink.png"
              alt=""
              className="vee-sticker-img vee-sticker-img--wink"
            />
          </div>
        </div>
        <p className="eyebrow">Mô phỏng hoàn tất</p>
        <h1>
          Đơn màu của bạn
          <br />
          đã sẵn sàng.
        </h1>
        <p>
          Mã đơn mẫu: <b>#MA240126</b>. Không có thanh toán hoặc đơn hàng thật
          được tạo.
        </p>
        <div className="button-row">
          <Button
            onClick={() => {
              setDone(false)
              go("home")
            }}
          >
            Tiếp tục mua sắm
          </Button>
          <Button kind="ghost" onClick={onViewOrder}>
            Xem đơn hàng mẫu
          </Button>
        </div>
      </div>
    )
  const labels = ["Liên hệ", "Địa chỉ", "Vận chuyển", "Thanh toán", "Kiểm tra"]
  return (
    <div className="page checkout">
      <section className="section checkout-head">
        <div className="checkout-head-top">
          <button
            onClick={() => go(checkoutMode === "buy_now" ? "detail" : "cart")}
          >
            {checkoutMode === "buy_now"
              ? "← Quay lại sản phẩm"
              : "← Quay lại giỏ hàng"}
          </button>
          <img
            src="/assets/marko-logo-light.png"
            alt="MARKO-ART"
            className="checkout-brand-logo"
          />
        </div>
        <p className="eyebrow">
          {checkoutMode === "buy_now"
            ? "Checkout mô phỏng · Mua ngay"
            : "Checkout mô phỏng"}
        </p>
        <h1>{labels[step - 1]}</h1>
        <div
          className="checkout-progress"
          style={
            {
              "--step-fill": `${(step / labels.length) * 100}%`,
            } as React.CSSProperties
          }
        >
          {labels.map((label, index) => (
            <button
              key={label}
              type="button"
              className={
                step === index + 1 ? "current" : step > index + 1 ? "done" : ""
              }
              onClick={() => index + 1 < step && setStep(index + 1)}
            >
              <b key={step > index + 1 ? `done-${index}` : `num-${index}`}>
                {step > index + 1 ? "✓" : index + 1}
              </b>
              <span>{label}</span>
            </button>
          ))}
        </div>
      </section>
      <form
        className="section checkout-grid"
        onSubmit={(e) => {
          e.preventDefault()
          if (step < 5) setStep(step + 1)
          else {
            onPlaceOrder(checkoutRows)
            setDone(true)
          }
        }}
      >
        <div key={step} className="form-panel step-panel-enter">
          {step === 1 && (
            <>
              <h2>01. Thông tin liên hệ</h2>
              <label>
                Họ và tên
                <input required defaultValue="Nguyễn Minh Anh" />
              </label>
              <label>
                Email
                <input
                  required
                  type="email"
                  defaultValue="minhanh@example.com"
                />
              </label>
              <label>
                Số điện thoại
                <input required defaultValue="0900 000 000" />
              </label>
            </>
          )}
          {step === 2 && (
            <>
              <h2>02. Địa chỉ giao hàng</h2>
              <label className="radio-row">
                <input type="radio" name="address" defaultChecked />
                <span>
                  Địa chỉ đã lưu
                  <small>123 Đường Sáng Tạo, Quận 3, TP. Hồ Chí Minh</small>
                </span>
              </label>
              <label className="radio-row">
                <input type="radio" name="address" /> Nhập địa chỉ mới
              </label>
              <div className="form-two">
                <label>
                  Tỉnh / Thành phố
                  <input required defaultValue="TP. Hồ Chí Minh" />
                </label>
                <label>
                  Quận / Huyện
                  <input required defaultValue="Quận 3" />
                </label>
              </div>
              <label>
                Phường / Xã
                <input required defaultValue="Phường Võ Thị Sáu" />
              </label>
              <label>
                Địa chỉ đường phố
                <input required defaultValue="123 Đường Sáng Tạo" />
              </label>
              <label>
                Ghi chú giao hàng
                <input placeholder="Không bắt buộc" />
              </label>
            </>
          )}
          {step === 3 && (
            <>
              <h2>03. Phương thức giao hàng mẫu</h2>
              <label className="method-card selected">
                <input type="radio" name="shipping" defaultChecked />
                <span>
                  <b>Giao hàng tiêu chuẩn</b>
                  <small>Thời gian và phí chờ doanh nghiệp xác nhận.</small>
                </span>
                <strong>Chờ xác nhận</strong>
              </label>
              <label className="method-card">
                <input type="radio" name="shipping" />
                <span>
                  <b>Nhận tại điểm bán</b>
                  <small>Chỉ khả dụng khi có dữ liệu cửa hàng.</small>
                </span>
                <strong>Đề xuất</strong>
              </label>
            </>
          )}
          {step === 4 && (
            <>
              <h2>04. Phương thức thanh toán mẫu</h2>
              {[
                "Thanh toán khi nhận hàng",
                "Chuyển khoản ngân hàng",
                "Thanh toán trực tuyến",
              ].map((item, index) => (
                <label
                  className={`method-card ${index === 0 ? "selected" : ""}`}
                  key={item}
                >
                  <input
                    type="radio"
                    name="payment"
                    defaultChecked={index === 0}
                  />
                  <span>
                    <b>{item}</b>
                    <small>Tùy chọn đề xuất, chưa kết nối dịch vụ thật.</small>
                  </span>
                </label>
              ))}
            </>
          )}
          {step === 5 && (
            <>
              <h2>05. Kiểm tra đơn hàng</h2>
              <article className="review-card">
                <span>
                  Liên hệ
                  <button type="button" onClick={() => setStep(1)}>
                    Sửa
                  </button>
                </span>
                <p>Nguyễn Minh Anh · minhanh@example.com · 0900 000 000</p>
              </article>
              <article className="review-card">
                <span>
                  Giao đến
                  <button type="button" onClick={() => setStep(2)}>
                    Sửa
                  </button>
                </span>
                <p>
                  123 Đường Sáng Tạo, Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh
                </p>
              </article>
              <article className="review-card">
                <span>
                  Phương thức
                  <button type="button" onClick={() => setStep(4)}>
                    Sửa
                  </button>
                </span>
                <p>Giao hàng tiêu chuẩn · Thanh toán khi nhận hàng</p>
              </article>
              <article className="review-card review-card--items">
                <span>
                  Sản phẩm thanh toán ({checkoutRows.length})
                  <b>{money(checkoutTotal)}</b>
                </span>
                <div className="review-items-list">
                  {checkoutRows.map((item) => (
                    <div className="review-item-row" key={item.cartKey}>
                      <span>
                        <b>{item.title}</b>
                        <small>
                          {item.variantSubtitle} · {item.skuCode} · SL:{" "}
                          {item.quantity}
                        </small>
                      </span>
                      <b>{money(item.price * item.quantity)}</b>
                    </div>
                  ))}
                </div>
              </article>
              <p className="prototype-note">
                Phí, thời gian và chính sách là dữ liệu cấu hình đang chờ xác
                nhận.
              </p>
            </>
          )}
          <div className="checkout-actions">
            {step > 1 && (
              <Button kind="ghost" onClick={() => setStep(step - 1)}>
                Quay lại
              </Button>
            )}
            <Button type="submit" icon>
              {step === 5 ? "Đặt đơn mô phỏng" : "Tiếp tục"}
            </Button>
          </div>
        </div>
        <aside className="summary">
          <p className="eyebrow">Đơn hàng</p>
          {checkoutRows.map((item) => (
            <div className="checkout-product" key={item.cartKey}>
              <div className="checkout-thumb">
                <MarkerArt product={item.product} />
              </div>
              <span>
                {item.title}
                <small>
                  {item.variantSubtitle} · {item.skuCode} · SL: {item.quantity}
                </small>
              </span>
              <b>{money(item.price * item.quantity)}</b>
            </div>
          ))}
          <hr />
          <div className="total">
            <span>Tổng cộng</span>
            <b>{money(checkoutTotal)}</b>
          </div>
          <small>
            Không kết nối cổng thanh toán hoặc hệ thống thương mại điện tử thật.
          </small>
        </aside>
      </form>
    </div>
  )
}

function Technology({ go }: { go: (p: Page) => void }) {
  const [activeAnatomy, setActiveAnatomy] = useState(0)
  const [refillCount, setRefillCount] = useState(8)

  const anatomyParts = [
    {
      code: "PART 01",
      title: "Nắp khóa khí chống khô Air-Lock Cap",
      subtitle: "Anti-Drying Dual Seal",
      badge: "Bảo vệ ngòi 180 ngày",
      desc: "Cấu trúc vòng đệm kín khí kép hạn chế tối đa sự bay hơi dung môi cồn, giữ đầu bút luôn ẩm mượt ngay cả khi làm việc liên tục tại studio.",
      specs: [
        ["Đỉnh nắp", "In mã màu & tên sắc độ chống phai"],
        ["Cơ chế đóng", "Khớp khóa âm thanh Click chuẩn xác"],
        ["Thiết kế gờ", "Chống lăn rơi khỏi bàn vẽ nghiêng"],
      ],
    },
    {
      code: "PART 02",
      title: "Đầu cọ đàn hồi siêu mượt Super-Flex Brush",
      subtitle: "Precision & Smooth Blending",
      badge: "Đàn hồi đa hướng",
      desc: "Sợi tổng hợp mật độ cao giữ form hoàn hảo sau hàng nghìn nét vẽ, cho phép chuyển đổi tức thì từ nét tỉa 0.5mm sang mảng cọ 6mm và blend màu không vệt.",
      specs: [
        ["Ứng dụng", "Character art, Manga, Hand Lettering, Shading"],
        ["Độ đàn hồi", "Tự hồi form 98% sau lực nhấn mạnh"],
        ["Khả năng thay thế", "Tháo lắp ngòi dự phòng trong 10 giây"],
      ],
    },
    {
      code: "PART 03",
      title: "Buồng chứa mực & Lõi dẫn vi mao dẫn",
      subtitle: "Micro-Capillary Ink Core",
      badge: "Dòng mực ổn định",
      desc: "Lõi sợi полиme mật độ đồng nhất cân bằng áp suất hai đầu bút, đảm bảo mực ra đều từ nét đầu tiên đến giọt cuối cùng mà không bị rò hay đứt nét.",
      specs: [
        ["Dung tích mẫu", "3.8ml mực sắc tố cao cấp (Có thể nạp lại)"],
        ["Vỏ thân bút", "Nhựa PP tái chế, bo tam giác công thái học"],
        ["Cân bằng áp suất", "Van điều tiết lưu lượng kép"],
      ],
    },
    {
      code: "PART 04",
      title: "Đầu vát Chisel Đa Góc Độ",
      subtitle: "Broad & Architectural Edge",
      badge: "3 độ rộng nét",
      desc: "Đầu vát nghiêng 35° chống mài mòn giúp phủ nền diện tích lớn mượt mà, kẻ khung poster Pop Art sắc cạnh và tạo hiệu ứng Pixel Art chuẩn xác.",
      specs: [
        ["Độ rộng nét", "1mm (cạnh nhọn) · 3mm (cạnh đứng) · 7mm (bản rộng)"],
        ["Ứng dụng", "Pop Art, Concept Architecture, Graphic Poster"],
        ["Độ bền ma sát", "Tối ưu trên giấy Marker, Bristol & Canson"],
      ],
    },
  ]

  const inkPillars = [
    {
      tag: "NON-TOXIC CERTIFIED",
      title: "Công thức mực an toàn, không độc hại",
      copy: "Dung môi cồn tinh khiết khử mùi gắt, không chứa Xylene hay Toluene, an toàn cho sinh viên mỹ thuật, học sinh và họa sĩ làm việc nhiều giờ trong phòng kín.",
      color: "#59dcdd",
      stat: "0% Xylene",
    },
    {
      tag: "ULTRA-PIGMENTED NEON",
      title: "Hạt sắc tố siêu mịn Neon & Pop Art",
      copy: "Mật độ hạt màu nano cao gấp 1.4× giúp các tông hồng #F83F91, tím #7540F5 và cyan #59DCDD bật sáng rực rỡ trên cả giấy trắng và giấy ngà.",
      color: "#f83f91",
      stat: "1.4× Sắc tố",
    },
    {
      tag: "ZERO-STREAK BLEND",
      title: "Chồng lớp mượt & Khô tức thì",
      copy: "Thời gian mở bề mặt (open-time) được tinh chỉnh để hai màu giao thoa tự nhiên trước khi khô hoàn toàn trong 3 giây, không làm xù mặt giấy.",
      color: "#7540f5",
      stat: "3s Khô nhanh",
    },
  ]

  const performanceMetrics = [
    {
      label: "Độ rực sắc tố Neon & Pop Art (Pigment Vibrancy)",
      marko: 96,
      standard: 68,
      note: "Giữ độ tươi sáng cao sau khi mực khô hoàn toàn",
    },
    {
      label: "Hiệu suất chuyển sắc & Blending (Seamless Gradient)",
      marko: 94,
      standard: 62,
      note: "Giao thoa mượt giữa 2–3 tông màu mà không để lại vệt cứng",
    },
    {
      label: "Độ bền màu & Chống phai sáng (Color Fastness)",
      marko: 92,
      standard: 58,
      note: "Kháng tia UV trong điều kiện trưng bày studio (dữ liệu minh họa)",
    },
    {
      label: "Kiểm soát thấm ngược & Chống lem (Anti-Bleed Control)",
      marko: 95,
      standard: 70,
      note: "Tối ưu khi dùng trên giấy định lượng từ 160gsm trở lên",
    },
  ]

  return (
    <div className="page info-page">
      <section className="info-hero">
        <div className="hero-backdrop" aria-hidden="true" />
        <div className="info-hero-copy">
          <p className="page-hero-breadcrumb hero-seq-eyebrow">
            <button type="button" onClick={() => go("home")}>
              Trang chủ
            </button>{" "}
            / Công nghệ
          </p>
          <p className="eyebrow light hero-seq-eyebrow">
            Color Lab Engineering · Công nghệ
          </p>
          <h1 className="hero-seq-headline">
            <span className="hero-line-mask">
              <span
                className="hero-line-inner"
                style={{ "--line-idx": 0 } as React.CSSProperties}
              >
                CÔNG NGHỆ MÀU
              </span>
            </span>
            <span className="hero-line-mask">
              <span
                className="hero-line-inner"
                style={{ "--line-idx": 1 } as React.CSSProperties}
              >
                <em className="hero-kinetic-word">BỨT PHÁ.</em>
              </span>
            </span>
          </h1>
          <p className="hero-seq-sub">
            Khám phá công thức mực Neon & Pop Art siêu sắc tố, cấu trúc bút hai
            đầu bền bỉ và hệ sinh thái nạp mực Refill thân thiện môi trường của
            MARKO-ART Creative Color Lab.
          </p>
          <div
            className="button-row hero-seq-ctas"
            style={{ marginTop: "28px" }}
          >
            <Button onClick={() => go("products")} icon>
              Mua bộ sưu tập Marker
            </Button>
            <Button kind="secondary" onClick={() => go("colors")}>
              Thử bảng mã màu
            </Button>
          </div>
        </div>
        <div className="info-hero-visual technology-hero-visual" aria-hidden="true">
          <img
            src="/assets/vee-technology.png"
            alt=""
            className="technology-hero-vee"
          />
        </div>
      </section>

      <section className="section tech-chemistry">
        <SectionHead
          kicker="01 · Custom Ink Chemistry"
          title="Hóa học sắc màu. Rực rỡ & An toàn."
          copy="Công thức mực độc quyền (dữ liệu minh họa kỹ thuật) được nghiên cứu để cân bằng giữa độ bùng nổ thị giác Pop Art và sự an toàn tuyệt đối cho người cầm bút."
        />
        <div className="chemistry-grid">
          {inkPillars.map((pillar) => (
            <article
              key={pillar.tag}
              className="chemistry-card"
              style={{ "--card-accent": pillar.color } as React.CSSProperties}
            >
              <div className="chemistry-card-top">
                <span className="pop-badge">{pillar.tag}</span>
                <strong>{pillar.stat}</strong>
              </div>
              <h3>{pillar.title}</h3>
              <p>{pillar.copy}</p>
              <div className="pigment-bar">
                <span style={{ background: pillar.color }} />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="tech-anatomy-section">
        <div className="section">
          <SectionHead
            light
            kicker="02 · Interactive Marker Anatomy"
            title="Giải phẫu từng chi tiết Marker."
            copy="Chạm vào từng bộ phận của bút để khám phá công nghệ ngòi kép Dual-Nib, cơ chế nắp chống khô Air-Lock và lõi dẫn mực ổn định."
          />
          <div className="anatomy-explorer">
            <div className="anatomy-diagram">
              <div className="anatomy-pen-stage">
                <MarkerArt product={products[3]} large />
                <div className="anatomy-hotspots">
                  {anatomyParts.map((part, idx) => (
                    <button
                      key={part.code}
                      type="button"
                      className={`hotspot-btn hotspot-btn--${idx + 1} ${
                        activeAnatomy === idx ? "active" : ""
                      }`}
                      onClick={() => setActiveAnatomy(idx)}
                    >
                      <b>0{idx + 1}</b>
                      <span>{part.subtitle}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="anatomy-tabs">
                {anatomyParts.map((part, idx) => (
                  <button
                    key={part.code}
                    type="button"
                    className={activeAnatomy === idx ? "active" : ""}
                    onClick={() => setActiveAnatomy(idx)}
                  >
                    <span>{part.code}</span>
                    <b>{part.title}</b>
                  </button>
                ))}
              </div>
            </div>
            <aside className="anatomy-detail-card">
              <span className="pop-badge pop-badge--cyan">
                {anatomyParts[activeAnatomy].badge}
              </span>
              <p className="eyebrow light">
                {anatomyParts[activeAnatomy].code} ·{" "}
                {anatomyParts[activeAnatomy].subtitle}
              </p>
              <h3>{anatomyParts[activeAnatomy].title}</h3>
              <p>{anatomyParts[activeAnatomy].desc}</p>
              <div className="anatomy-spec-list">
                {anatomyParts[activeAnatomy].specs.map(([label, val]) => (
                  <div key={label}>
                    <span>{label}</span>
                    <b>{val}</b>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="section feature-story">
        <div className="feature-story-copy">
          <p className="eyebrow">03 · Dual-Nib Mastery</p>
          <h2>Đầu bút kép tạo nên nhịp điệu.</h2>
          <p>
            Mỗi cây bút MARKO-ART kết hợp sự uyển chuyển của đầu cọ Brush và sự
            mạnh mẽ của đầu vát Chisel. Dữ liệu kỹ thuật bên dưới minh họa trực
            quan trải nghiệm công cụ.
          </p>
          <Button onClick={() => go("products")} icon>
            Xem sản phẩm
          </Button>
        </div>
        <div className="vee-tech-accent" aria-hidden="true">
          <img
            src="/assets/vee-pose-a.png"
            alt=""
            className="vee-sticker-img vee-sticker-img--float"
          />
        </div>
        <div className="tip-board">
          <article>
            <span className="tip-shape tip-shape--brush" />
            <b>Đầu cọ Brush</b>
            <small>Linh hoạt 0.5mm – 6mm · Blending & Manga</small>
          </article>
          <article>
            <span className="tip-shape tip-shape--chisel" />
            <b>Đầu vát Chisel</b>
            <small>Góc 35° · Tô mảng lớn & Pop Art</small>
          </article>
          <article>
            <span className="tip-shape tip-shape--fine" />
            <b>Đầu nét Fine</b>
            <small>Chi tiết sắc sảo · Viền nét & Pixel Art</small>
          </article>
        </div>
      </section>

      <section className="section tech-charts-section">
        <SectionHead
          kicker="04 · Color Fastness & Blending Charts"
          title="Độ bền màu & Hiệu suất chuyển sắc."
          copy="Biểu đồ đối chiếu hiệu năng giữa công thức mực MARKO-ART Color Lab và dòng marker thông thường (số liệu minh họa thử nghiệm nội bộ)."
        />
        <div className="performance-chart-card">
          <div className="chart-legend">
            <span>
              <i style={{ background: "#f83f91" }} /> MARKO-ART Lab Formula
            </span>
            <span>
              <i style={{ background: "#b8b1c0" }} /> Marker tiêu chuẩn
            </span>
          </div>
          <div className="chart-rows">
            {performanceMetrics.map((metric) => (
              <div className="chart-row" key={metric.label}>
                <div className="chart-row-head">
                  <b>{metric.label}</b>
                  <small>{metric.note}</small>
                </div>
                <div className="chart-bars">
                  <div className="chart-bar-track">
                    <div
                      className="chart-bar-fill chart-bar-fill--marko"
                      style={{ width: `${metric.marko}%` }}
                    >
                      <span>MARKO-ART · {metric.marko}%</span>
                    </div>
                  </div>
                  <div className="chart-bar-track chart-bar-track--muted">
                    <div
                      className="chart-bar-fill chart-bar-fill--std"
                      style={{ width: `${metric.standard}%` }}
                    >
                      <span>Tiêu chuẩn · {metric.standard}%</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section eco-refill-section">
        <div className="eco-refill-banner">
          <div className="eco-copy">
            <span className="pop-badge pop-badge--cyan">
              05 · ECO-FRIENDLY REFILLABLE TECH
            </span>
            <h2>
              Nạp mực dễ dàng.
              <br />
              <em>Giảm 78% nhựa thải.</em>
            </h2>
            <p>
              Đừng vứt bỏ cây bút yêu thích khi hết mực. Hệ thống ống nạp mực
              nhỏ giọt Refill Booster và ngòi thay thế giúp một thân bút
              MARKO-ART đồng hành cùng bạn qua hàng chục dự án minh họa.
            </p>
            <div className="eco-calculator">
              <label>
                Số lần nạp lại trên 1 thân bút: <b>{refillCount} lần nạp</b>
              </label>
              <input
                type="range"
                min={2}
                max={12}
                value={refillCount}
                onChange={(e) => setRefillCount(Number(e.target.value))}
              />
              <div className="eco-stats">
                <div>
                  <b>{refillCount - 1} vỏ bút</b>
                  <span>Nhựa được cắt giảm</span>
                </div>
                <div>
                  <b>{money(refillCount * 22000)}</b>
                  <span>Chi phí tiết kiệm ước tính</span>
                </div>
                <div>
                  <b>15 giây</b>
                  <span>Thời gian nạp qua đầu ngòi</span>
                </div>
              </div>
            </div>
          </div>
          <div className="eco-steps">
            <article>
              <b>01</b>
              <h3>Mở nắp & Nhỏ mực</h3>
              <p>
                Chấm đầu vòi lọ Refill trực tiếp vào ngòi Chisel hoặc rút nhẹ
                ngòi để nhỏ 25–30 giọt mực chuẩn mã màu.
              </p>
            </article>
            <article>
              <b>02</b>
              <h3>Cân bằng mao dẫn</h3>
              <p>
                Đậy kín nắp Air-Lock và đặt bút nằm ngang trong 3 phút để mực
                lan tỏa đồng đều sang cả hai đầu bút.
              </p>
            </article>
            <article>
              <b>03</b>
              <h3>Thay ngòi khi cần</h3>
              <p>
                Sử dụng nhíp kẹp thay ngòi Brush hoặc Chisel mới để khôi phục
                trải nghiệm vẽ như bút vừa mở hộp.
              </p>
            </article>
          </div>
        </div>
      </section>
    </div>
  )
}

function Gallery({
  go,
  openPosterLightbox,
}: {
  go: (p: Page) => void
  openPosterLightbox: () => void
}) {
  const [filter, setFilter] = useState("Tất cả")
  const [selected, setSelected] = useState<number | null>(null)
  const works = [
    {
      image:
        "https://images.unsplash.com/photo-1715634091309-3a7bf0260ce1?auto=format&fit=crop&w=1100&q=85",
      title: "Studio Sketch 01",
      category: "Sketch",
    },
    {
      image:
        "https://images.unsplash.com/photo-1569309338532-a0c01062acc8?auto=format&fit=crop&w=1100&q=85",
      title: "Line & Motion",
      category: "Minh họa",
    },
    {
      image:
        "https://images.unsplash.com/photo-1645340207130-b42395776e73?auto=format&fit=crop&w=1100&q=85",
      title: "Creative Table",
      category: "Thử nghiệm",
    },
  ]
  if (selected !== null) {
    const work = works[selected]
    return (
      <div className="page artwork-detail">
        <button onClick={() => setSelected(null)}>← Trở lại gallery</button>
        <div className="artwork-layout">
          <img src={work.image} alt={work.title} />
          <div>
            <p className="eyebrow">{work.category}</p>
            <h1>{work.title}</h1>
            <p>
              Nội dung cảm hứng minh họa cho cách marker có thể xuất hiện trong
              quy trình sáng tạo. Không gán tên nghệ sĩ hoặc tuyên bố quyền sử
              dụng tác phẩm.
            </p>
            <div className="art-colors">
              {swatches.slice(0, 5).map((item) => (
                <i key={item[0]} style={{ background: item[1] }} />
              ))}
            </div>
            <Button onClick={() => go("colors")} icon>
              Khám phá màu sử dụng
            </Button>
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className="page gallery-page">
      <section className="gallery-hero">
        <div className="hero-backdrop" aria-hidden="true" />
        <div className="gallery-hero-copy">
          <p className="eyebrow light hero-seq-eyebrow">
            Creative inspiration
          </p>
          <h1 className="hero-seq-headline">
            <span className="hero-line-mask">
              <span
                className="hero-line-inner"
                style={{ "--line-idx": 0 } as React.CSSProperties}
              >
                Ý TƯỞNG KHÔNG
              </span>
            </span>
            <span className="hero-line-mask">
              <span
                className="hero-line-inner"
                style={{ "--line-idx": 1 } as React.CSSProperties}
              >
                <em className="hero-kinetic-word">ĐỨNG YÊN.</em>
              </span>
            </span>
          </h1>
          <p className="gallery-hero-sub hero-seq-sub">
            Không gian trưng bày poster Pop-Art, sketch và thử nghiệm sắc màu từ
            Creative Color Lab.
          </p>
        </div>
        <div
          className="vee-corner-sticker vee-corner-sticker--gallery hero-seq-vee"
          aria-hidden="true"
        >
          <img
            src="/assets/vee-pose-b.png"
            alt=""
            className="vee-sticker-img"
          />
        </div>
      </section>
      <section className="section gallery-browser">
        <div className="gallery-poster-feature hero-seq-poster">
          <div className="poster-spotlight-wrap">
            <PosterSpotlightCard
              badgeText="TÁC PHẨM NỔI BẬT"
              onOpenLightbox={openPosterLightbox}
            />
          </div>
          <div className="gallery-poster-copy">
            <span className="pop-badge pop-badge--cyan">
              TÁC PHẨM NỔI BẬT • VEE & XE SẮC MÀU
            </span>
            <h2>Chuyến xe Pop-Art xuyên thành phố Neon.</h2>
            <p>
              Poster chủ đạo của Creative Color Lab giữ trọn từng chi tiết từ
              dòng chữ vòm MARKO-ART, chú mèo cưỡi bút marker bay lượn đến chiếc
              xe vàng biển số MARKO do Vee cầm lái. Di chuột để cảm nhận hiệu
              ứng nghiêng 3D hoặc nhấn vào poster để phóng to toàn màn hình.
            </p>
            <div className="art-colors">
              {swatches.slice(0, 6).map((item) => (
                <i
                  key={item[0]}
                  style={{ background: item[1] }}
                  title={`${item[0]} · ${item[2]}`}
                />
              ))}
            </div>
            <div className="button-row">
              <Button onClick={openPosterLightbox} icon>
                Phóng to Poster gốc
              </Button>
              <Button kind="ghost" onClick={() => go("colors")}>
                Khám phá bảng màu
              </Button>
            </div>
          </div>
        </div>
        <div className="chips">
          {["Tất cả", "Sketch", "Minh họa", "Thử nghiệm"].map((item) => (
            <button
              key={item}
              type="button"
              className={filter === item ? "selected" : ""}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="art-grid">
          {works
            .filter((work) => filter === "Tất cả" || work.category === filter)
            .map((work, i) => {
              const index = works.indexOf(work)
              return (
                <button
                  key={work.title}
                  type="button"
                  className="filter-item-enter"
                  style={
                    {
                      "--item-delay": `${Math.min(i, 4) * 25}ms`,
                    } as React.CSSProperties
                  }
                  onClick={() => setSelected(index)}
                >
                  <img src={work.image} alt={work.title} />
                  <span>
                    <small>{work.category}</small>
                    <b>{work.title}</b>
                  </span>
                </button>
              )
            })}
        </div>
      </section>
    </div>
  )
}

function GlobalSearch({
  query,
  setQuery,
  openProduct,
  selectCatalogColor,
  go,
}: {
  query: string
  setQuery: (value: string) => void
  openProduct: (product: Product) => void
  selectCatalogColor: (idx: number) => void
  go: (page: Page) => void
}) {
  const results = products.filter(
    (product) =>
      product.name.toLowerCase().includes(query.toLowerCase()) ||
      product.meta.toLowerCase().includes(query.toLowerCase()),
  )
  const colorResults = colorCatalog.filter(
    (item) =>
      item.code.toLowerCase().includes(query.toLowerCase()) ||
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      item.family.toLowerCase().includes(query.toLowerCase()) ||
      item.hex.toLowerCase().includes(query.toLowerCase()),
  )
  return (
    <div className="page search-page section">
      <p className="eyebrow">Global search</p>
      <div className="global-search-box">
        <Icon name="search" />
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Tìm sản phẩm, mã màu, bộ sưu tập..."
        />
        {query && <button onClick={() => setQuery("")}>Xóa</button>}
      </div>
      {!query ? (
        <div className="search-suggestions">
          <h2>Bắt đầu với một ý tưởng.</h2>
          <p>Tìm kiếm đề xuất</p>
          <div className="chips">
            {["Bút Marker Lẻ", "Set 12", "P-01", "Màu tím"].map((item) => (
              <button key={item} onClick={() => setQuery(item)}>
                {item}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="search-result-head">
            <h2>Kết quả cho “{query}”</h2>
            <span>{results.length + colorResults.length} kết quả</span>
          </div>
          {results.length + colorResults.length === 0 ? (
            <div className="empty-search">
              <h2>Chưa tìm thấy màu phù hợp.</h2>
              <p>Thử mã màu ngắn hơn hoặc khám phá toàn bộ sản phẩm.</p>
              <Button onClick={() => go("products")}>
                Xem tất cả sản phẩm
              </Button>
            </div>
          ) : (
            <div className="search-results-layout">
              <div>
                <h3>Sản phẩm</h3>
                {results.map((product) => (
                  <button
                    className="search-product"
                    key={product.id}
                    onClick={() => openProduct(product)}
                  >
                    <MarkerArt product={product} />
                    <span>
                      <b>{product.name}</b>
                      <small>{product.meta}</small>
                    </span>
                    <strong>{money(product.price)}</strong>
                  </button>
                ))}
              </div>
              <div>
                <h3>Mã màu minh họa</h3>
                <div className="search-colors">
                  {colorResults.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        const idx = colorCatalog.findIndex(
                          (c) => c.code === item.code,
                        )
                        if (idx >= 0) selectCatalogColor(idx)
                        go("colors")
                      }}
                    >
                      <i style={{ background: item.hex }} />
                      <b>{item.code}</b>
                      <small>{item.name}</small>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function Auth({
  onSuccess,
  notify,
  showCheckoutNotice,
}: {
  onSuccess: () => void
  notify: (message: string) => void
  showCheckoutNotice: boolean
}) {
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin")
  const [showPassword, setShowPassword] = useState(false)
  const [complete, setComplete] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [shakeError, setShakeError] = useState("")
  const [shakeTick, setShakeTick] = useState(0)

  const switchMode = (nextMode: "signin" | "signup" | "forgot") => {
    setShakeError("")
    setMode(nextMode)
  }

  if (complete)
    return (
      <div className="auth-success">
        <div className="success-hero-pair">
          <span className="success-badge-pop">✓</span>
          <div className="vee-celebrate-sticker" aria-hidden="true">
            <img
              src="/assets/vee-wink.png"
              alt=""
              className="vee-sticker-img vee-sticker-img--wink"
            />
          </div>
        </div>
        <p className="eyebrow">Prototype state</p>
        <h1>Yêu cầu đã được ghi nhận.</h1>
        <p>
          Đây là trạng thái mô phỏng. Không có email hoặc dữ liệu tài khoản thật
          được gửi hay lưu trữ.
        </p>
        <Button
          onClick={() => {
            setComplete(false)
            setMode("signin")
          }}
        >
          Trở lại đăng nhập
        </Button>
      </div>
    )
  return (
    <div className="auth-page">
      <aside>
        <img src="/assets/marko-logo-dark.png" alt="MARKO-ART" />
        <h2>
          YOUR COLORS.
          <br />
          YOUR ACCOUNT.
        </h2>
        <p>Lưu màu, theo dõi đơn mẫu và tiếp tục hành trình sáng tạo.</p>
        <div className="vee-auth-sticker" aria-hidden="true">
          <img
            src="/assets/vee-wink.png"
            alt=""
            className="vee-sticker-img vee-sticker-img--wink"
          />
        </div>
      </aside>
      <form
        key={`form-${shakeTick}`}
        noValidate
        className={`auth-form ${shakeError ? "auth-form--shake" : ""}`}
        onSubmit={(event) => {
          event.preventDefault()
          const formEl = event.currentTarget
          if (!formEl.checkValidity()) {
            setShakeError(
              "Vui lòng điền đầy đủ thông tin hợp lệ (mật khẩu tối thiểu 8 ký tự).",
            )
            setShakeTick((t) => t + 1)
            const firstInvalid =
              formEl.querySelector<HTMLElement>(":invalid")
            firstInvalid?.focus()
            return
          }
          setShakeError("")
          setSubmitting(true)
          window.setTimeout(() => {
            setSubmitting(false)
            if (mode === "forgot") setComplete(true)
            else {
              notify(
                mode === "signup"
                  ? "Đăng ký mô phỏng thành công"
                  : "Đăng nhập thành công",
              )
              onSuccess()
            }
          }, 400)
        }}
      >
        {showCheckoutNotice && (
          <div className="auth-checkout-notice" role="status">
            <span aria-hidden="true">i</span>
            <p>Vui lòng đăng nhập để tiếp tục mua hàng.</p>
          </div>
        )}
        <img
          src="/assets/marko-logo-light.png"
          alt="MARKO-ART"
          className="auth-form-logo"
        />
        <div key={mode} className="auth-mode-stage">
          <p className="eyebrow">Account access</p>
          <h1>
            {mode === "signin"
              ? "Đăng nhập"
              : mode === "signup"
                ? "Tạo tài khoản"
                : "Quên mật khẩu"}
          </h1>
          <p>
            {mode === "forgot"
              ? "Nhập email để mô phỏng yêu cầu đặt lại mật khẩu."
              : "Tài khoản chỉ dùng để trình diễn prototype."}
          </p>
          {mode === "signup" && (
            <label>
              Họ và tên
              <input required placeholder="Nguyễn Minh Anh" />
            </label>
          )}
          <label>
            Email
            <input required type="email" placeholder="minhanh@example.com" />
          </label>
          {mode !== "forgot" && (
            <>
              <label>
                Mật khẩu
                <span className="password-field">
                  <input
                    required
                    minLength={8}
                    type={showPassword ? "text" : "password"}
                    placeholder="Tối thiểu 8 ký tự"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <span
                      key={showPassword ? "hide" : "show"}
                      className="pw-toggle-label"
                    >
                      {showPassword ? "Ẩn" : "Hiện"}
                    </span>
                  </button>
                </span>
              </label>
              {mode === "signup" && (
                <label>
                  Xác nhận mật khẩu
                  <input required minLength={8} type="password" />
                </label>
              )}
            </>
          )}
          {mode === "signup" && (
            <label className="check-row">
              <input required type="checkbox" /> Tôi đồng ý với điều khoản và
              chính sách mẫu.
            </label>
          )}
        </div>
        {shakeError && <p className="auth-error-msg">{shakeError}</p>}
        <Button
          type="submit"
          disabled={submitting}
          className={submitting ? "btn--loading" : ""}
          icon={!submitting}
        >
          {submitting
            ? "Đang xử lý..."
            : mode === "signin"
              ? "Đăng nhập"
              : mode === "signup"
                ? "Tạo tài khoản"
                : "Gửi yêu cầu mẫu"}
        </Button>
        <div className="auth-links">
          {mode === "signin" && (
            <button type="button" onClick={() => switchMode("forgot")}>
              Quên mật khẩu?
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              switchMode(mode === "signup" ? "signin" : "signup")
            }
          >
            {mode === "signup"
              ? "Đã có tài khoản? Đăng nhập"
              : "Chưa có tài khoản? Đăng ký"}
          </button>
        </div>
      </form>
    </div>
  )
}

const accountItems = [
  ["overview", "Tổng quan"],
  ["profile", "Hồ sơ của tôi"],
  ["addresses", "Sổ địa chỉ"],
  ["orders", "Đơn hàng"],
  ["order-detail", "Chi tiết đơn hàng"],
  ["tracking", "Theo dõi đơn"],
  ["wishlist", "Sản phẩm yêu thích"],
  ["colors", "Màu đã lưu"],
  ["notifications", "Thông báo"],
  ["settings", "Cài đặt"],
] as const

function Account({
  section,
  setSection,
  orderItems,
  wishlist,
  savedColors,
  toggleWishlist,
  addToCart,
  openProduct,
  selectCatalogColor,
  go,
  notify,
  signOut,
}: {
  section: string
  setSection: (section: string) => void
  orderItems: CartItem[]
  wishlist: number[]
  savedColors: string[]
  toggleWishlist: (id: number) => void
  addToCart: (qty?: number, variant?: Product) => void
  openProduct: (product: Product) => void
  selectCatalogColor: (idx: number) => void
  go: (page: Page) => void
  notify: (message: string) => void
  signOut: () => void
}) {
  return (
    <div className="account-page section">
      <div className="account-mobile-nav">
        <span>Tài khoản /</span>
        <select
          value={section}
          onChange={(event) => setSection(event.target.value)}
        >
          {accountItems.map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <aside className="account-sidebar">
        <div className="account-person">
          <span>MA</span>
          <div>
            <b>Minh Anh</b>
            <small>minhanh@example.com</small>
          </div>
        </div>
        {accountItems.map(([key, label]) => (
          <button
            key={key}
            className={`${section === key ? "selected" : ""} ${
              key === "order-detail" || key === "tracking"
                ? "account-sublink"
                : ""
            }`}
            onClick={() => setSection(key)}
          >
            {label}
          </button>
        ))}
        <button className="signout" onClick={signOut}>
          Đăng xuất
        </button>
      </aside>
      <section className="account-content">
        {section === "overview" && (
          <AccountOverview
            setSection={setSection}
            orderItems={orderItems}
            wishlist={wishlist}
            savedColors={savedColors}
            go={go}
          />
        )}
        {section === "profile" && <Profile notify={notify} />}
        {section === "addresses" && <Addresses notify={notify} />}
        {section === "orders" && (
          <Orders setSection={setSection} orderItems={orderItems} />
        )}
        {section === "order-detail" && (
          <OrderDetail
            setSection={setSection}
            orderItems={orderItems}
            notify={notify}
          />
        )}
        {section === "tracking" && (
          <Tracking
            setSection={setSection}
            orderItems={orderItems}
            go={go}
          />
        )}
        {section === "request" && (
          <RequestForm setSection={setSection} notify={notify} />
        )}
        {section === "wishlist" && (
          <Wishlist
            ids={wishlist}
            toggleWishlist={toggleWishlist}
            addToCart={addToCart}
            openProduct={openProduct}
            go={go}
          />
        )}
        {section === "colors" && (
          <SavedColors
            codes={savedColors}
            selectCatalogColor={selectCatalogColor}
            go={go}
          />
        )}
        {section === "notifications" && <Notifications notify={notify} />}
        {section === "settings" && (
          <Settings notify={notify} signOut={signOut} />
        )}
      </section>
    </div>
  )
}

function AccountOverview({
  setSection,
  orderItems,
  wishlist,
  savedColors,
  go,
}: {
  setSection: (section: string) => void
  orderItems: CartItem[]
  wishlist: number[]
  savedColors: string[]
  go: (page: Page) => void
}) {
  const orderTotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  )
  const totalUnits = orderItems.reduce((sum, item) => sum + item.quantity, 0)
  const leadTitle =
    orderItems.length > 1
      ? `${orderItems[0].title} & ${orderItems.length - 1} sản phẩm khác`
      : (orderItems[0]?.title ?? "Bộ marker 12 màu")
  return (
    <>
      <div className="account-welcome-row">
        <div>
          <p className="eyebrow">My MARKO-ART</p>
          <h1>
            Chào Minh Anh,
            <br />
            màu hôm nay là gì?
          </h1>
        </div>
        <div className="vee-account-sticker" aria-hidden="true">
          <img
            src="/assets/vee-wink.png"
            alt=""
            className="vee-sticker-img vee-sticker-img--wink"
          />
        </div>
      </div>
      <div className="account-stats">
        <button onClick={() => setSection("orders")}>
          <b>02</b>
          <span>Đơn hàng mẫu</span>
        </button>
        <button onClick={() => setSection("wishlist")}>
          <b>{wishlist.length}</b>
          <span>Sản phẩm yêu thích</span>
        </button>
        <button onClick={() => setSection("colors")}>
          <b>{savedColors.length}</b>
          <span>Màu đã lưu</span>
        </button>
      </div>
      <div className="dashboard-grid">
        <article className="current-order">
          <div>
            <p className="eyebrow">Đơn gần đây · #MA240126</p>
            <span className="status-badge">Đang chuẩn bị</span>
          </div>
          <h3>{leadTitle}</h3>
          <p>
            {totalUnits} sản phẩm · Tổng cộng {money(orderTotal)} (dữ liệu
            prototype).
          </p>
          <div className="current-order-links">
            <button onClick={() => setSection("order-detail")}>
              Xem chi tiết <Icon name="arrow" />
            </button>
            <button onClick={() => setSection("tracking")}>
              Theo dõi đơn <Icon name="arrow" />
            </button>
          </div>
        </article>
        <article className="quick-actions">
          <h3>Truy cập nhanh</h3>
          <button onClick={() => setSection("profile")}>
            Chỉnh sửa hồ sơ <span>→</span>
          </button>
          <button onClick={() => setSection("addresses")}>
            Quản lý địa chỉ <span>→</span>
          </button>
          <button onClick={() => go("products")}>
            Tiếp tục khám phá <span>→</span>
          </button>
        </article>
      </div>
    </>
  )
}

function Profile({ notify }: { notify: (message: string) => void }) {
  const [editing, setEditing] = useState(false)
  return (
    <form
      className="account-form"
      onSubmit={(event) => {
        event.preventDefault()
        setEditing(false)
        notify("Đã lưu hồ sơ mô phỏng")
      }}
    >
      <div className="account-title">
        <div>
          <p className="eyebrow">Personal details</p>
          <h1>Hồ sơ của tôi</h1>
        </div>
        {!editing && (
          <Button onClick={() => setEditing(true)}>Chỉnh sửa</Button>
        )}
      </div>
      <div className="profile-avatar">
        <span>MA</span>
        <button type="button">Đổi ảnh</button>
      </div>
      <div className="form-two">
        <label>
          Họ và tên
          <input disabled={!editing} defaultValue="Nguyễn Minh Anh" />
        </label>
        <label>
          Số điện thoại
          <input disabled={!editing} defaultValue="0900 000 000" />
        </label>
      </div>
      <label>
        Email
        <input disabled defaultValue="minhanh@example.com" />
      </label>
      <label>
        Ngày sinh
        <input disabled={!editing} type="date" defaultValue="2002-08-16" />
      </label>
      {editing && (
        <div className="button-row form-actions">
          <Button type="submit">Lưu thay đổi</Button>
          <Button kind="ghost" onClick={() => setEditing(false)}>
            Hủy
          </Button>
        </div>
      )}
    </form>
  )
}

function Addresses({ notify }: { notify: (message: string) => void }) {
  const [adding, setAdding] = useState(false)
  const [deleted, setDeleted] = useState(false)
  return (
    <div>
      <div className="account-title">
        <div>
          <p className="eyebrow">Vietnam addresses</p>
          <h1>Sổ địa chỉ</h1>
        </div>
        <Button onClick={() => setAdding(!adding)}>+ Thêm địa chỉ</Button>
      </div>
      {adding && (
        <form
          className="address-form"
          onSubmit={(event) => {
            event.preventDefault()
            setAdding(false)
            notify("Đã thêm địa chỉ mẫu")
          }}
        >
          <div className="form-two">
            <label>
              Người nhận
              <input required placeholder="Nguyễn Minh Anh" />
            </label>
            <label>
              Số điện thoại
              <input required placeholder="0900 000 000" />
            </label>
          </div>
          <div className="form-two">
            <label>
              Tỉnh / Thành phố
              <input required placeholder="TP. Hồ Chí Minh" />
            </label>
            <label>
              Quận / Huyện
              <input required placeholder="Quận 3" />
            </label>
          </div>
          <label>
            Phường / Xã
            <input required placeholder="Phường Võ Thị Sáu" />
          </label>
          <label>
            Địa chỉ đường phố
            <input required placeholder="Số nhà, tên đường" />
          </label>
          <div className="button-row form-actions">
            <Button type="submit">Lưu địa chỉ</Button>
            <Button kind="ghost" onClick={() => setAdding(false)}>
              Hủy
            </Button>
          </div>
        </form>
      )}
      {!deleted ? (
        <article className="address-card">
          <div>
            <span className="status-badge">Mặc định</span>
            <h3>Nguyễn Minh Anh</h3>
            <p>0900 000 000</p>
            <p>
              123 Đường Sáng Tạo, Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh
            </p>
          </div>
          <div>
            <button onClick={() => setAdding(true)}>Chỉnh sửa</button>
            <button
              onClick={() => {
                setDeleted(true)
                notify("Đã xóa địa chỉ mẫu")
              }}
            >
              Xóa
            </button>
          </div>
        </article>
      ) : (
        <div className="mini-empty">
          <h3>Chưa có địa chỉ đã lưu.</h3>
          <p>Thêm địa chỉ để rút ngắn bước checkout.</p>
        </div>
      )}
    </div>
  )
}

function Orders({
  setSection,
  orderItems,
}: {
  setSection: (section: string) => void
  orderItems: CartItem[]
}) {
  const [tab, setTab] = useState("Tất cả")
  const orderTotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  )
  return (
    <div>
      <div className="account-title">
        <div>
          <p className="eyebrow">Order history</p>
          <h1>Đơn hàng của tôi</h1>
        </div>
      </div>
      <div className="order-tabs">
        {["Tất cả", "Đang xử lý", "Đang giao", "Đã giao", "Đã hủy"].map(
          (item) => (
            <button
              key={item}
              type="button"
              className={tab === item ? "selected" : ""}
              onClick={() => setTab(item)}
            >
              {item}
            </button>
          ),
        )}
      </div>
      <div key={tab} className="filter-item-enter">
        {tab === "Đã hủy" ? (
          <div className="mini-empty">
            <h3>Không có đơn đã hủy.</h3>
            <p>Trạng thái trống của dữ liệu prototype.</p>
          </div>
        ) : (
          <article className="order-card">
            <div className="order-card-head">
              <span>
                <b>#MA240126</b>
                <small>26.01.2026</small>
              </span>
              <span className="status-badge">Đang chuẩn bị</span>
            </div>
            <div className="order-products-list">
              {orderItems.map((item) => (
                <div className="order-product" key={item.cartKey}>
                  <div className="order-thumb">
                    <MarkerArt product={item.product} />
                  </div>
                  <span>
                    <b>{item.title}</b>
                    <small>
                      {item.variantSubtitle} · {item.skuCode} · Số lượng:{" "}
                      {item.quantity}
                    </small>
                  </span>
                  <strong>{money(item.price * item.quantity)}</strong>
                </div>
              ))}
            </div>
            <div className="order-card-foot">
              <span>
                Tổng đơn <b>{money(orderTotal)}</b>
              </span>
              <div>
                <button onClick={() => setSection("tracking")}>
                  Theo dõi đơn
                </button>
                <Button onClick={() => setSection("order-detail")}>
                  Xem chi tiết
                </Button>
              </div>
            </div>
          </article>
        )}
      </div>
    </div>
  )
}

function OrderDetail({
  setSection,
  orderItems,
  notify,
}: {
  setSection: (section: string) => void
  orderItems: CartItem[]
  notify: (message: string) => void
}) {
  const orderTotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  )
  return (
    <div className="order-detail-view">
      <div className="order-subnav">
        <button className="back-link" onClick={() => setSection("orders")}>
          ← Trở lại đơn hàng
        </button>
        <div className="order-subnav-pills">
          <button
            type="button"
            className="active"
            onClick={() => setSection("order-detail")}
          >
            Chi tiết đơn hàng
          </button>
          <button type="button" onClick={() => setSection("tracking")}>
            Theo dõi đơn →
          </button>
        </div>
      </div>
      <div className="account-title">
        <div>
          <p className="eyebrow">Chi tiết đơn hàng · 26.01.2026</p>
          <h1>Đơn #MA240126</h1>
        </div>
        <span className="status-badge">Đang chuẩn bị</span>
      </div>
      <div className="order-detail-grid">
        <article className="order-detail-product-card">
          <h3>Sản phẩm</h3>
          <div className="order-products-list">
            {orderItems.map((item) => (
              <div className="order-product" key={item.cartKey}>
                <div className="order-thumb">
                  <MarkerArt product={item.product} />
                </div>
                <span>
                  <b>{item.title}</b>
                  <small>
                    {item.variantSubtitle} · {item.skuCode} · Số lượng:{" "}
                    {item.quantity}
                  </small>
                </span>
                <strong>{money(item.price * item.quantity)}</strong>
              </div>
            ))}
          </div>
        </article>
        <article>
          <h3>Giao đến</h3>
          <p>
            <b>Nguyễn Minh Anh</b> · 0900 000 000
          </p>
          <p>123 Đường Sáng Tạo, Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh</p>
        </article>
        <article>
          <h3>Thanh toán mẫu</h3>
          <p>Thanh toán khi nhận hàng · Chưa thanh toán</p>
        </article>
        <article className="order-totals">
          <h3>Tóm tắt thanh toán</h3>
          <span>
            Tạm tính <b>{money(orderTotal)}</b>
          </span>
          <span>
            Vận chuyển <b>Chờ xác nhận</b>
          </span>
          <span className="order-totals-final">
            Tổng <b>{money(orderTotal)}</b>
          </span>
        </article>
      </div>
      <div className="button-row order-actions">
        <Button onClick={() => setSection("tracking")} icon>
          Theo dõi đơn
        </Button>
        <Button kind="ghost" onClick={() => setSection("request")}>
          Yêu cầu hủy
        </Button>
        <Button kind="ghost" onClick={() => notify("Đã mở luồng hỗ trợ mẫu")}>
          Liên hệ hỗ trợ
        </Button>
      </div>
    </div>
  )
}

function Tracking({
  setSection,
  orderItems,
  go,
}: {
  setSection: (section: string) => void
  orderItems: CartItem[]
  go: (page: Page) => void
}) {
  const orderTotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  )
  const stages = [
    ["Đã đặt đơn", "26.01 · 09:30", "done"],
    ["Đã xác nhận", "26.01 · 10:15", "done"],
    ["Đang chuẩn bị", "26.01 · 14:20", "current"],
    ["Đã giao vận", "Chưa cập nhật", ""],
    ["Đang giao", "Chưa cập nhật", ""],
    ["Đã giao", "Chưa cập nhật", ""],
  ]
  return (
    <div className="order-tracking-view">
      <div className="order-subnav">
        <button className="back-link" onClick={() => setSection("orders")}>
          ← Trở lại đơn hàng
        </button>
        <div className="order-subnav-pills">
          <button type="button" onClick={() => setSection("order-detail")}>
            ← Xem chi tiết đơn
          </button>
          <button
            type="button"
            className="active"
            onClick={() => setSection("tracking")}
          >
            Theo dõi đơn
          </button>
        </div>
      </div>
      <div className="account-title">
        <div>
          <p className="eyebrow">Sample tracking</p>
          <h1>Theo dõi #MA240126</h1>
        </div>
        <span className="status-badge">Đang chuẩn bị</span>
      </div>
      <p className="prototype-note">
        Dòng thời gian này là dữ liệu mô phỏng, không kết nối đơn vị vận chuyển
        thật.
      </p>
      <div className="tracking-desktop-grid">
        <div className="timeline-card">
          <h3>Tiến độ vận chuyển</h3>
          <div className="timeline">
            {stages.map(([name, time, state]) => (
              <div key={name} className={state}>
                <i />
                <span>
                  <b>{name}</b>
                  <small>{time}</small>
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="tracking-side-stack">
          <div className="tracking-items-card">
            <div className="tracking-items-head">
              <h3>Sản phẩm trong kiện hàng ({orderItems.length})</h3>
              <b>{money(orderTotal)}</b>
            </div>
            {orderItems.map((item) => (
              <article className="tracking-summary" key={item.cartKey}>
                <div className="order-thumb">
                  <MarkerArt product={item.product} />
                </div>
                <div>
                  <b>{item.title}</b>
                  <small>
                    {item.variantSubtitle} · SL: {item.quantity}
                  </small>
                </div>
                <strong>{money(item.price * item.quantity)}</strong>
              </article>
            ))}
            <div className="tracking-support-row">
              <small>Giao đến Quận 3, TP. Hồ Chí Minh</small>
              <button onClick={() => go("support")}>Cần hỗ trợ?</button>
            </div>
          </div>
          <article className="tracking-address-box">
            <h3>Thông tin nhận hàng</h3>
            <p>
              <b>Nguyễn Minh Anh</b> · 0900 000 000
            </p>
            <p>
              123 Đường Sáng Tạo, Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh
            </p>
            <div className="button-row" style={{ marginTop: "18px" }}>
              <Button
                kind="ghost"
                onClick={() => setSection("order-detail")}
              >
                Xem chi tiết đơn #MA240126
              </Button>
            </div>
          </article>
        </div>
      </div>
    </div>
  )
}

function RequestForm({
  setSection,
  notify,
}: {
  setSection: (section: string) => void
  notify: (message: string) => void
}) {
  const [sent, setSent] = useState(false)
  if (sent)
    return (
      <div className="request-success">
        <span>✓</span>
        <h1>Đã gửi yêu cầu mẫu.</h1>
        <p>
          Trạng thái: Chờ xem xét. Quy tắc hủy/hoàn tiền cần được doanh nghiệp
          xác nhận.
        </p>
        <Button onClick={() => setSection("orders")}>Về đơn hàng</Button>
      </div>
    )
  return (
    <form
      className="account-form"
      onSubmit={(event) => {
        event.preventDefault()
        setSent(true)
        notify("Đã gửi yêu cầu hủy mẫu")
      }}
    >
      <button
        type="button"
        className="back-link"
        onClick={() => setSection("order-detail")}
      >
        ← Trở lại chi tiết đơn
      </button>
      <p className="eyebrow">Configurable request</p>
      <h1>Yêu cầu hủy đơn</h1>
      <label>
        Lý do
        <select required defaultValue="">
          <option value="" disabled>
            Chọn lý do
          </option>
          <option>Đặt nhầm sản phẩm</option>
          <option>Muốn thay đổi địa chỉ</option>
          <option>Lý do khác</option>
        </select>
      </label>
      <label>
        Mô tả thêm
        <textarea rows={5} placeholder="Chia sẻ thêm thông tin..." />
      </label>
      <label className="upload-box">
        + Tải hình ảnh hỗ trợ <small>Chỉ là placeholder giao diện</small>
        <input type="file" accept="image/*" />
      </label>
      <p className="prototype-note">
        Điều kiện và thời hạn xử lý là quy tắc kinh doanh đang chờ xác nhận.
      </p>
      <Button type="submit">Gửi yêu cầu</Button>
    </form>
  )
}

function Wishlist({
  ids,
  toggleWishlist,
  addToCart,
  openProduct,
  go,
}: {
  ids: number[]
  toggleWishlist: (id: number) => void
  addToCart: (qty?: number, variant?: Product) => void
  openProduct: (product: Product) => void
  go: (page: Page) => void
}) {
  const items = products.filter((product) => ids.includes(product.id))
  return (
    <div>
      <div className="account-title">
        <div>
          <p className="eyebrow">Saved products</p>
          <h1>Yêu thích</h1>
        </div>
      </div>
      {items.length ? (
        <div className="account-product-grid">
          {items.map((product) => (
            <article key={product.id}>
              <div>
                <MarkerArt product={product} />
              </div>
              <h3>{product.name}</h3>
              <p>{product.meta}</p>
              <b>{money(product.price)}</b>
              <div>
                <button onClick={() => openProduct(product)}>
                  Xem chi tiết
                </button>
                <button
                  onClick={() => {
                    addToCart(1, product)
                    toggleWishlist(product.id)
                  }}
                >
                  Chuyển vào giỏ
                </button>
                <button onClick={() => toggleWishlist(product.id)}>Xóa</button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mini-empty">
          <h3>Danh sách yêu thích đang trống.</h3>
          <Button onClick={() => go("products")}>Khám phá sản phẩm</Button>
        </div>
      )}
    </div>
  )
}

function SavedColors({
  codes,
  selectCatalogColor,
  go,
}: {
  codes: string[]
  selectCatalogColor: (idx: number) => void
  go: (page: Page) => void
}) {
  const colors = colorCatalog.filter((item) => codes.includes(item.code))
  return (
    <div>
      <div className="account-title">
        <div>
          <p className="eyebrow">Color favorites</p>
          <h1>Màu đã lưu</h1>
        </div>
      </div>
      {colors.length ? (
        <div className="saved-color-grid">
          {colors.map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => {
                const idx = colorCatalog.findIndex(
                  (c) => c.code === item.code,
                )
                if (idx >= 0) selectCatalogColor(idx)
                go("colors")
              }}
            >
              <i style={{ background: item.hex }} />
              <b>{item.code}</b>
              <small>
                {item.name} · {item.hex}
              </small>
            </button>
          ))}
        </div>
      ) : (
        <div className="mini-empty">
          <h3>Chưa có màu đã lưu.</h3>
          <Button onClick={() => go("colors")}>Mở bảng màu</Button>
        </div>
      )}
    </div>
  )
}

function Notifications({ notify }: { notify: (message: string) => void }) {
  const [read, setRead] = useState<number[]>([2])
  const items = [
    ["Đơn #MA240126 đã được xác nhận", "Giao dịch · 15 phút trước"],
    ["Vee có bảng màu mới cho bạn", "Cảm hứng · Hôm qua"],
    ["Hồ sơ đã được cập nhật", "Tài khoản · 20.01.2026"],
  ]
  return (
    <div>
      <div className="account-title">
        <div>
          <p className="eyebrow">Notification center</p>
          <h1>Thông báo</h1>
        </div>
        <button
          className="text-button"
          onClick={() => {
            setRead([0, 1, 2])
            notify("Đã đánh dấu tất cả là đã đọc")
          }}
        >
          Đánh dấu đã đọc
        </button>
      </div>
      <div className="notification-list">
        {items.map((item, index) => (
          <button
            key={item[0]}
            className={read.includes(index) ? "read" : ""}
            onClick={() => setRead([...read, index])}
          >
            <i />
            <span>
              <b>{item[0]}</b>
              <small>{item[1]}</small>
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

function Settings({
  notify,
  signOut,
}: {
  notify: (message: string) => void
  signOut: () => void
}) {
  return (
    <div>
      <div className="account-title">
        <div>
          <p className="eyebrow">Security & preferences</p>
          <h1>Cài đặt</h1>
        </div>
      </div>
      <section className="settings-card">
        <h3>Bảo mật</h3>
        <label>
          Mật khẩu hiện tại
          <input type="password" placeholder="••••••••" />
        </label>
        <label>
          Mật khẩu mới
          <input type="password" placeholder="Tối thiểu 8 ký tự" />
        </label>
        <Button onClick={() => notify("Đã cập nhật mật khẩu mô phỏng")}>
          Đổi mật khẩu
        </Button>
      </section>
      <section className="settings-card">
        <h3>Thông báo</h3>
        <label className="toggle-row">
          <span>
            Cập nhật đơn hàng<small>Thông báo giao dịch mô phỏng</small>
          </span>
          <input type="checkbox" defaultChecked />
        </label>
        <label className="toggle-row">
          <span>
            Email cảm hứng<small>Nhận nội dung MARKO-ART</small>
          </span>
          <input type="checkbox" />
        </label>
      </section>
      <section className="danger-zone">
        <h3>Phiên tài khoản</h3>
        <button onClick={signOut}>Đăng xuất</button>
        <button
          onClick={() => notify("Tính năng xóa tài khoản cần bước xác nhận")}
        >
          Yêu cầu xóa tài khoản
        </button>
      </section>
    </div>
  )
}

function Support({
  mode,
  go,
  notify,
}: {
  mode: "faq" | "contact"
  go: (page: Page) => void
  notify: (message: string) => void
}) {
  const [query, setQuery] = useState("")
  const [quickTopic, setQuickTopic] = useState("")
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0)
  const [selectedStyleGuide, setSelectedStyleGuide] = useState(0)
  const faqListRef = useRef<HTMLDivElement | null>(null)
  const [sent, setSent] = useState(false)
  const [submittedTicket, setSubmittedTicket] = useState({
    name: "",
    email: "",
    category: "Theo dõi đơn hàng",
    message: "",
  })
  const [chatMessages, setChatMessages] = useState<
    { sender: "bot" | "user"; text: string; time: string }[]
  >([
    {
      sender: "bot",
      text: "Xin chào! Mình là Vee từ trạm Hỗ trợ MARKO-ART. Bạn cần tra cứu đơn hàng, tư vấn chọn ngòi hay đổi trả 1-1?",
      time: "Vừa xong",
    },
  ])
  const [chatInput, setChatInput] = useState("")

  const faqs = [
    [
      "Đơn hàng",
      "Làm thế nào để theo dõi trạng thái đơn hàng của tôi?",
      "Bạn có thể truy cập mục Tài khoản → Đơn hàng → Theo dõi đơn (ví dụ mã đơn mẫu #MA240126) hoặc nhập mã đơn vào khung Live Chat bên dưới để xem từng mốc xác nhận, đóng gói và giao vận.",
    ],
    [
      "Giao hàng",
      "Phí vận chuyển và thời gian giao hàng được tính như thế nào?",
      "MARKO-ART miễn phí vận chuyển cho đơn hàng mẫu từ 500.000đ. Với đơn dưới 500.000đ, phí giao tiêu chuẩn nội thành là 25.000đ (1–2 ngày) và ngoại tỉnh là 35.000đ (2–4 ngày làm việc). Lưu ý: Đây là biểu phí minh họa.",
    ],
    [
      "Đổi trả",
      "Chính sách đổi trả và bảo hành 1 đổi 1 áp dụng ra sao?",
      "Chúng tôi cam kết 1 ĐỔI 1 trong vòng 15 ngày kể từ khi nhận hàng nếu bút bị khô mực sẵn, rò mực, tưa ngòi do lỗi sản xuất hoặc giao nhầm mã màu. Bạn không mất thêm bất kỳ chi phí vận chuyển đổi hàng nào.",
    ],
    [
      "Sản phẩm",
      "Làm sao chọn đúng đầu ngòi cho Pixel Art, Lettering hay Sketching?",
      "Đầu vát Chisel rất hợp với Pixel Art và tô mảng lớn nhờ cạnh phẳng sắc nét; đầu cọ Brush đàn hồi sinh ra cho Hand Lettering, Manga và chuyển sắc (Blending); trong khi bút 2 đầu (Brush / Chisel) đáp ứng trọn vẹn mọi nhu cầu.",
    ],
    [
      "Màu sắc",
      "Làm sao để bảo quản marker không bị khô mực và lệch tông?",
      "Hãy luôn đậy nắp đến khi nghe tiếng 'Click' và bảo quản bút ở tư thế NẰM NGANG nơi thoáng mát, tránh ánh nắng trực tiếp để mực phân bổ cân bằng ở cả hai đầu ngòi.",
    ],
    [
      "Tài khoản",
      "Mã ưu đãi COLOR10 hoặc COLORFULL sử dụng như thế nào?",
      "Tại trang Giỏ hàng, bạn chỉ cần nhập mã COLOR10 (hoặc COLORFULL) vào ô 'Mã ưu đãi mẫu' và nhấn Áp dụng để được giảm ngay 10% trên tổng tạm tính.",
    ],
  ]

  const selectionGuides = [
    {
      style: "Pixel Art & Graphic Block",
      recommendedNib: "Đầu vát (Chisel Nib)",
      badge: "NÉT VUÔNG SẮC CẠNH",
      color: "#59dcdd",
      paper: "Giấy Marker 180gsm bề mặt láng mịn",
      setPick: "Combo Creative Color Lab / Set 12 Basic",
      tip: "Dùng mặt nghiêng 35° của đầu Chisel chấm vuông góc hoặc kéo ngang đều tay để tạo các ô pixel đồng nhất, không bị chồng rìa mực.",
    },
    {
      style: "Hand Lettering & Calligraphy",
      recommendedNib: "Đầu cọ (Flexible Brush Nib)",
      badge: "THANH ĐẬM LINH HOẠT",
      color: "#f83f91",
      paper: "Giấy Bristol hoặc giấy Marker 160gsm+",
      setPick: "Set 24 Pastel Tones / Marker đơn tự chọn",
      tip: "Nhấn nhẹ đầu cọ khi đưa nét lên (upstroke) để tạo nét mảnh và tăng lực nhấn khi kéo nét xuống (downstroke), kết hợp chạm nhẹ 2 đầu bút để tạo chữ chuyển màu.",
    },
    {
      style: "Character Sketching & Manga",
      recommendedNib: "Đầu kép (Brush / Chisel Dual-Nib)",
      badge: "BLENDING ĐA LỚP",
      color: "#7540f5",
      paper: "Giấy Canson Marker / Sketchbook 200gsm",
      setPick: "Set 36 Manga Colors / Set 72 Master Edition",
      tip: "Tô lớp nền (base coat) bằng đầu Chisel khi mực còn ướt, sau đó dùng đầu Brush đi ngay tông đậm hơn để tạo chiều sâu bóng đổ mịn màng.",
    },
  ]

  const quickTopics = [
    { label: "Tra cứu đơn hàng", category: "Đơn hàng" },
    { label: "Chính sách đổi trả", category: "Đổi trả" },
    { label: "Hướng dẫn chọn ngòi", category: "Sản phẩm" },
  ]

  const filteredFaqs = faqs.filter((item) => {
    const matchesQuick = !quickTopic || item[0] === quickTopic
    const matchesSearch = item
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase())
    return matchesQuick && matchesSearch
  })

  const sendChatMessage = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    const lower = trimmed.toLowerCase()
    let reply =
      "Vee đã ghi nhận câu hỏi của bạn! Đội ngũ hỗ trợ MARKO-ART sẽ phản hồi chi tiết qua email hoặc bạn có thể điền Form Hỗ Trợ kế bên để nhận mã ưu tiên #SP-2601 nhé."
    if (lower.includes("đơn") || lower.includes("ma240126")) {
      reply =
        "Đơn hàng mẫu #MA240126 đang ở trạng thái 'Đang chuẩn bị' tại kho TP.HCM và dự kiến bàn giao vận chuyển trong hôm nay!"
    } else if (lower.includes("đổi") || lower.includes("bảo hành")) {
      reply =
        "MARKO-ART áp dụng Bảo hành 1 ĐỔI 1 trong 15 ngày nếu bút khô mực, lỗi ngòi hoặc sai mã màu. Bạn chỉ cần chọn danh mục 'Bảo hành 1 đổi 1' ở biểu mẫu bên cạnh!"
    } else if (lower.includes("ngòi") || lower.includes("pixel") || lower.includes("lettering")) {
      reply =
        "Gợi ý nhanh từ Vee: Chọn ngòi Chisel cho Pixel Art & mảng phẳng; chọn ngòi Brush cho Lettering & Manga Shading!"
    }
    setChatMessages((current) => [
      ...current,
      { sender: "user", text: trimmed, time: "Vừa xong" },
      { sender: "bot", text: reply, time: "Phản hồi tự động" },
    ])
    setChatInput("")
  }

  return (
    <div className="page support-page">
      <section className="support-hero">
        <div className="hero-backdrop" aria-hidden="true" />
        <div className="support-hero-inner">
          <p className="eyebrow light hero-seq-eyebrow">
            User Support Hub · Hỗ trợ người dùng
          </p>
          <h1 className="hero-seq-headline">
            <span className="hero-line-mask">
              <span
                className="hero-line-inner"
                style={{ "--line-idx": 0 } as React.CSSProperties}
              >
                CÓ CÂU HỎI?
              </span>
            </span>
            <span className="hero-line-mask">
              <span
                className="hero-line-inner"
                style={{ "--line-idx": 1 } as React.CSSProperties}
              >
                <em className="hero-kinetic-word">VEE Ở ĐÂY.</em>
              </span>
            </span>
          </h1>
          <p className="support-hero-sub hero-seq-sub">
            Trung tâm tra cứu FAQ, cẩm nang chọn ngòi & bảo quản bút, cam kết
            bảo hành 1 đổi 1 và hỗ trợ trực tiếp từ MARKO-ART Creative Color Lab.
          </p>
          <div className="support-tabs hero-seq-ctas">
            <button
              type="button"
              className={mode === "faq" ? "selected" : ""}
              onClick={() => go("faq")}
            >
              01 · Câu hỏi thường gặp (FAQ)
            </button>
            <button
              type="button"
              className={mode === "contact" ? "selected" : ""}
              onClick={() => go("support")}
            >
              02 · Liên hệ & Hỗ trợ trực tiếp
            </button>
          </div>
        </div>
      </section>

      <section className="section support-warranty-strip">
        <div className="warranty-banner">
          <div className="warranty-head">
            <span className="pop-badge">WARRANTY & 1-TO-1 REPLACEMENT</span>
            <h2>Cam kết Bảo hành & Đổi mới 1-1.</h2>
            <p>
              Mỗi cây bút MARKO-ART đều được kiểm định chất lượng đầu ngòi và
              lượng mực trước khi xuất xưởng (chính sách minh họa).
            </p>
          </div>
          <div className="warranty-cards">
            <article>
              <b>1 ĐỔI 1</b>
              <h3>Trong 15 ngày đầu</h3>
              <p>
                Đổi mới ngay nếu bút bị khô mực sẵn, rò rỉ mực hoặc đầu ngòi
                Brush/Chisel bị biến dạng từ nhà sản xuất.
              </p>
            </article>
            <article>
              <b>100%</b>
              <h3>Chuẩn mã màu đã đặt</h3>
              <p>
                Giao bù miễn phí 2 chiều nếu mã màu bút lẻ hoặc bộ set không
                đúng với đơn hàng bạn đã chọn.
              </p>
            </article>
            <article>
              <b>24/7</b>
              <h3>Hỗ trợ kỹ thuật & Refill</h3>
              <p>
                Đồng hành trọn đời sản phẩm với hướng dẫn nạp mực, thay ngòi và
                mẹo xử lý giấy vẽ từ đội ngũ Color Lab.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="section faq-layout">
        <div className="faq-head-bar hero-seq-bar">
          <div>
            <p className="eyebrow">01 · Interactive FAQ</p>
            <h2 className="faq-side-title">Câu hỏi thường gặp</h2>
          </div>
          <div className="search-box faq-search-box">
            <Icon name="search" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm đơn hàng, phí ship, đổi trả..."
            />
            {(query || quickTopic) && (
              <button
                type="button"
                className="faq-clear-btn"
                onClick={() => {
                  setQuery("")
                  setQuickTopic("")
                }}
              >
                Xóa
              </button>
            )}
          </div>
        </div>
        <div className="faq-main-container">
          <div className="faq-vee-banner hero-seq-banner">
            <div className="faq-vee-banner-copy">
              <span className="pop-badge pop-badge--cyan hero-seq-banner-badge">
                VEE SUPPORT STATION
              </span>
              <h4 className="hero-seq-banner-title">
                Vee sẵn sàng gỡ rối mọi thắc mắc về màu & đơn hàng!
              </h4>
              <p className="hero-seq-banner-sub">
                Chọn nhanh câu hỏi bên dưới hoặc gửi yêu cầu trực tiếp qua biểu
                mẫu hỗ trợ để được phản hồi nhanh nhất.
              </p>
              <div className="faq-quick-pills hero-seq-banner-pills">
                {quickTopics.map((topic) => {
                  const active = quickTopic === topic.category
                  return (
                    <button
                      key={topic.label}
                      type="button"
                      className={active ? "active" : ""}
                      onClick={() => {
                        const next = active ? "" : topic.category
                        setQuickTopic(next)
                        setOpenFaqIndex(0)
                        faqListRef.current?.scrollIntoView({
                          behavior: "smooth",
                          block: "nearest",
                        })
                      }}
                    >
                      {topic.label}
                    </button>
                  )
                })}
              </div>
            </div>
            <div
              className="faq-vee-sticker hero-seq-banner-vee"
              aria-hidden="true"
            >
              <img
                src="/assets/vee-greeting.png"
                alt=""
                className="vee-sticker-img"
              />
            </div>
          </div>
          <div ref={faqListRef} className="faq-accordion-list">
            {filteredFaqs.map((item, idx) => {
              const isOpen = openFaqIndex === idx
              return (
                <div
                  key={item[1]}
                  className={`faq-accordion-item filter-item-enter ${isOpen ? "open" : ""}`}
                  style={
                    {
                      "--item-delay": `${Math.min(idx, 5) * 24}ms`,
                    } as React.CSSProperties
                  }
                >
                  <button
                    type="button"
                    className="faq-accordion-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  >
                    <span>{item[0]}</span>
                    <strong>{item[1]}</strong>
                    <b aria-hidden="true">+</b>
                  </button>
                  <div className="accordion-collapse" aria-hidden={!isOpen}>
                    <div className="accordion-collapse-inner">
                      <p className="faq-accordion-body">{item[2]}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
          {!filteredFaqs.length && (
            <div className="mini-empty">
              <h3>Không tìm thấy câu hỏi khớp từ khóa.</h3>
              <p>
                Hãy thử từ khóa khác hoặc gửi biểu mẫu hỗ trợ trực tiếp bên dưới.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="care-guide-section">
        <div className="section">
          <SectionHead
            light
            kicker="02 · Marker Care & Selection Guide"
            title="Chọn ngòi chuẩn gu. Giữ bút bền lâu."
            copy="Chọn phong cách sáng tạo của bạn để xem gợi ý đầu bút tối ưu, loại giấy khuyên dùng và quy tắc bảo quản từ MARKO-ART."
          />
          <div className="style-selector-tabs">
            {selectionGuides.map((guide, idx) => (
              <button
                key={guide.style}
                type="button"
                className={selectedStyleGuide === idx ? "active" : ""}
                onClick={() => setSelectedStyleGuide(idx)}
              >
                <span>0{idx + 1}</span>
                <b>{guide.style}</b>
              </button>
            ))}
          </div>
          <div className="style-guide-panel">
            <div className="style-guide-main">
              <span
                className="pop-badge"
                style={{
                  background: selectionGuides[selectedStyleGuide].color,
                  color: "#302e36",
                }}
              >
                {selectionGuides[selectedStyleGuide].badge}
              </span>
              <h3>{selectionGuides[selectedStyleGuide].style}</h3>
              <p>{selectionGuides[selectedStyleGuide].tip}</p>
              <div className="style-guide-meta">
                <div>
                  <span>Đầu bút khuyên dùng</span>
                  <b>{selectionGuides[selectedStyleGuide].recommendedNib}</b>
                </div>
                <div>
                  <span>Định lượng giấy tối ưu</span>
                  <b>{selectionGuides[selectedStyleGuide].paper}</b>
                </div>
                <div>
                  <span>Dòng sản phẩm gợi ý</span>
                  <b>{selectionGuides[selectedStyleGuide].setPick}</b>
                </div>
              </div>
              <Button onClick={() => go("products")} icon>
                Chọn Marker theo gợi ý này
              </Button>
            </div>
            <div className="care-rules-box">
              <h4>4 Quy Tắc Vàng Bảo Quản Marker</h4>
              <ul>
                <li>
                  <b>01 · Luôn đặt bút nằm ngang:</b> Giữ áp suất mực cân bằng
                  cho cả hai đầu Brush và Chisel, tránh dồn mực về một phía.
                </li>
                <li>
                  <b>02 · Đóng nắp đến tiếng "Click":</b> Kích hoạt vòng khóa
                  khí Air-Lock ngay sau khi tô để ngăn bay hơi cồn.
                </li>
                <li>
                  <b>03 · Chọn giấy từ 160gsm+:</b> Hạn chế hút cồn quá nhanh
                  và bảo vệ sợi ngòi cọ không bị xơ tưa.
                </li>
                <li>
                  <b>04 · Lau ngòi sau khi Blend:</b> Quệt nhẹ đầu Brush lên
                  giấy trắng sau khi pha với màu tối để ngòi luôn sạch.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section support-hub-bottom">
        <div className="support-form-wrapper">
          {sent ? (
            <div className="support-success">
              <span>✓</span>
              <p className="eyebrow">Ticket Created · #SP-2601</p>
              <h2>Yêu cầu đã được ghi nhận!</h2>
              <p>
                Cảm ơn <b>{submittedTicket.name || "bạn"}</b>. Yêu cầu thuộc
                danh mục <b>{submittedTicket.category}</b> đã được chuyển đến bộ
                phận CSKH (mô phỏng). Phản hồi sẽ gửi tới{" "}
                <b>{submittedTicket.email || "email của bạn"}</b>.
              </p>
              <Button
                onClick={() => {
                  setSent(false)
                }}
              >
                Gửi yêu cầu khác
              </Button>
            </div>
          ) : (
            <form
              className="direct-support-form"
              onSubmit={(event) => {
                event.preventDefault()
                setSent(true)
                notify("Đã gửi biểu mẫu hỗ trợ #SP-2601")
              }}
            >
              <p className="eyebrow">03 · Direct Support Form</p>
              <h2>Gửi yêu cầu hỗ trợ trực tiếp</h2>
              <p>
                Điền thông tin bên dưới để yêu cầu bảo hành 1 đổi 1, tra cứu đơn
                hoặc nhận tư vấn kỹ thuật từ MARKO-ART.
              </p>
              <div className="form-two">
                <label>
                  Họ và tên (Name)
                  <input
                    required
                    value={submittedTicket.name}
                    onChange={(e) =>
                      setSubmittedTicket({
                        ...submittedTicket,
                        name: e.target.value,
                      })
                    }
                    placeholder="Nguyễn Minh Anh"
                  />
                </label>
                <label>
                  Email
                  <input
                    required
                    type="email"
                    value={submittedTicket.email}
                    onChange={(e) =>
                      setSubmittedTicket({
                        ...submittedTicket,
                        email: e.target.value,
                      })
                    }
                    placeholder="minhanh@example.com"
                  />
                </label>
              </div>
              <label>
                Danh mục vấn đề (Issue Category)
                <select
                  required
                  value={submittedTicket.category}
                  onChange={(e) =>
                    setSubmittedTicket({
                      ...submittedTicket,
                      category: e.target.value,
                    })
                  }
                >
                  <option>Theo dõi đơn hàng</option>
                  <option>Bảo hành 1 đổi 1 / Lỗi kỹ thuật</option>
                  <option>Tư vấn chọn ngòi & bảng màu</option>
                  <option>Phí vận chuyển & Đổi trả</option>
                  <option>Yêu cầu hợp tác / Khác</option>
                </select>
              </label>
              <label>
                Nội dung chi tiết (Message)
                <textarea
                  required
                  rows={5}
                  value={submittedTicket.message}
                  onChange={(e) =>
                    setSubmittedTicket({
                      ...submittedTicket,
                      message: e.target.value,
                    })
                  }
                  placeholder="Mô tả mã đơn hàng, mã màu hoặc câu hỏi cần hỗ trợ..."
                />
              </label>
              <Button type="submit" icon>
                Gửi yêu cầu hỗ trợ
              </Button>
            </form>
          )}
        </div>

        <aside className="live-chat-widget">
          <div className="live-chat-head">
            <div>
              <img
                src="/assets/marko-logo-dark.png"
                alt="MARKO-ART"
                className="chat-head-logo"
              />
              <span className="online-dot" />
              <b>Vee Live Chat · Trực tuyến</b>
            </div>
            <small>Phản hồi tức thì</small>
          </div>
          <div className="live-chat-messages">
            {chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`chat-bubble chat-bubble--${msg.sender}`}
              >
                <p>{msg.text}</p>
                <small>{msg.time}</small>
              </div>
            ))}
          </div>
          <div className="live-chat-quick">
            {[
              "Tra cứu đơn #MA240126",
              "Thủ tục đổi mới 1-1",
              "Chọn ngòi cho Pixel Art",
            ].map((promptText) => (
              <button
                key={promptText}
                type="button"
                onClick={() => sendChatMessage(promptText)}
              >
                {promptText}
              </button>
            ))}
          </div>
          <form
            className="live-chat-input"
            onSubmit={(e) => {
              e.preventDefault()
              sendChatMessage(chatInput)
            }}
          >
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Nhập câu hỏi cho Vee..."
            />
            <button type="submit">Gửi</button>
          </form>
        </aside>
      </section>
    </div>
  )
}

function Policies() {
  const [tab, setTab] = useState("Bảo mật")
  const tabs = ["Bảo mật", "Điều khoản", "Vận chuyển", "Đổi trả", "Thanh toán"]
  return (
    <div className="page policy-page">
      <section className="policy-head section">
        <p className="eyebrow">Placeholder policies</p>
        <h1>Chính sách & thông tin pháp lý</h1>
        <p>
          Tất cả nội dung dưới đây là cấu trúc placeholder, chưa phải điều khoản
          chính thức của MARKO-ART.
        </p>
      </section>
      <section className="section policy-layout">
        <nav>
          {tabs.map((item) => (
            <button
              key={item}
              className={tab === item ? "selected" : ""}
              onClick={() => setTab(item)}
            >
              {item}
            </button>
          ))}
        </nav>
        <article>
          <span>CẬP NHẬT MẪU · 2026</span>
          <h2>Chính sách {tab}</h2>
          {[
            "Phạm vi áp dụng",
            "Thông tin cần xác nhận",
            "Quy trình đề xuất",
          ].map((item) => (
            <section key={item}>
              <h3>{item}</h3>
              <p>
                Nội dung chính thức cần được cung cấp và rà soát bởi doanh
                nghiệp trước khi công bố. Phần này chỉ minh họa cấu trúc, phân
                cấp và khả năng đọc của trang chính sách.
              </p>
            </section>
          ))}
        </article>
      </section>
    </div>
  )
}

function Compare({ openProduct }: { openProduct: (product: Product) => void }) {
  const [items, setItems] = useState([products[0], products[2], products[3]])
  return (
    <div className="page compare-page section">
      <p className="eyebrow">Product comparison</p>
      <div className="account-title">
        <div>
          <h1>So sánh sản phẩm</h1>
          <p>Chỉ các thuộc tính có dữ liệu minh họa được hiển thị.</p>
        </div>
        <button className="text-button" onClick={() => setItems([])}>
          Xóa tất cả
        </button>
      </div>
      {items.length ? (
        <div className="compare-grid">
          <div className="compare-labels">
            <b>Sản phẩm</b>
            <span>Giá mẫu</span>
            <span>Phân loại</span>
            <span>Số màu</span>
            <span>Đầu bút</span>
            <span>Hành động</span>
          </div>
          {items.map((product) => (
            <div key={product.id} className="compare-column">
              <button
                className="compare-remove"
                onClick={() =>
                  setItems(items.filter((item) => item.id !== product.id))
                }
              >
                ×
              </button>
              <div>
                <MarkerArt product={product} />
              </div>
              <h3>{product.name}</h3>
              <span>{money(product.price)}</span>
              <span>
                {product.kind === "set" ? "Bộ / Set màu" : "Bút marker lẻ"}
              </span>
              <span>
                {product.name.includes("12")
                  ? "12 màu (mẫu)"
                  : product.name.includes("24")
                    ? "24 màu (mẫu)"
                    : "01 màu"}
              </span>
              <span>Chờ xác nhận</span>
              <Button onClick={() => openProduct(product)}>Xem sản phẩm</Button>
            </div>
          ))}
        </div>
      ) : (
        <div className="mini-empty">
          <h3>Chưa có sản phẩm để so sánh.</h3>
          <p>Thêm sản phẩm từ danh sách để bắt đầu.</p>
        </div>
      )}
    </div>
  )
}

function About({
  go,
  openPosterLightbox,
}: {
  go: (p: Page) => void
  openPosterLightbox: () => void
}) {
  return (
    <div className="page about-page">
      <section className="about-hero">
        <div className="hero-backdrop" aria-hidden="true" />
        <div className="about-hero-copy">
          <p className="eyebrow light hero-seq-eyebrow">About MARKO-ART</p>
          <h1 className="hero-seq-headline">
            <span className="hero-line-mask">
              <span
                className="hero-line-inner"
                style={{ "--line-idx": 0 } as React.CSSProperties}
              >
                WHERE COLORS
              </span>
            </span>
            <span className="hero-line-mask">
              <span
                className="hero-line-inner"
                style={{ "--line-idx": 1 } as React.CSSProperties}
              >
                <em className="hero-kinetic-word">BECOME CREATIVITY.</em>
              </span>
            </span>
          </h1>
          <p className="hero-seq-sub">
            MARKO-ART là không gian màu dành cho những người trẻ muốn biến nét
            vẽ thành tiếng nói riêng.
          </p>
          <div className="hero-seq-ctas">
            <Button onClick={() => go("products")} icon>
              Khám phá sản phẩm
            </Button>
          </div>
        </div>
        <div className="about-logo hero-seq-stamp">
          <img src="/assets/marko-logo-dark.png" alt="MARKO-ART" />
        </div>
      </section>
      <section className="section brand-story">
        <article className="brand-story-with-vee">
          <span>01 · Brand History / Lịch sử thương hiệu</span>
          <div>
            <h2>Màu sắc bắt đầu từ một nét vẽ.</h2>
            <p>
              MARKO-ART được định hướng như một Creative Color Lab dành cho cộng
              đồng minh họa, thiết kế và những người đang bắt đầu khám phá
              marker. Nội dung lịch sử chính thức sẽ được cập nhật từ tài liệu
              thương hiệu đã xác minh.
            </p>
          </div>
          <div className="vee-about-accent" aria-hidden="true">
            <img
              src="/assets/vee-pose-a.png"
              alt=""
              className="vee-sticker-img vee-sticker-img--float"
            />
          </div>
        </article>
        <article className="brand-mantra">
          <span>02 · Brand Mantra / Châm ngôn</span>
          <div>
            <h2>MAKE YOUR COLORS LOUD.</h2>
            <p>
              Mỗi màu là một lựa chọn cá nhân. Mỗi nét vẽ là một cách biến ý
              tưởng thành tiếng nói riêng.
            </p>
          </div>
        </article>
        <article>
          <span>03 · Future Vision / Định hướng</span>
          <div>
            <h2>Mở rộng thế giới sáng tạo bằng màu.</h2>
            <p>
              Tầm nhìn đề xuất là xây dựng một hệ sinh thái khám phá sản phẩm,
              mã màu và cảm hứng trực quan, dễ tiếp cận cho nhiều cấp độ sáng
              tạo.
            </p>
          </div>
        </article>
      </section>
      <section className="section about-poster-showcase">
        <div className="about-poster-copy">
          <span className="pop-badge">CREATIVE COLOR LAB ARTWORK</span>
          <h2>Thế giới Pop-Art sống động của Vee & MARKO-ART.</h2>
          <p>
            Từ phòng nghiên cứu sắc màu đến những con phố rực ánh neon, mỗi cây
            bút marker là tấm vé đưa ý tưởng cá nhân bứt tốc. Khám phá thêm các
            tác phẩm cộng đồng tại thư viện Cảm hứng.
          </p>
          <div className="button-row">
            <Button onClick={() => go("gallery")} icon>
              Khám phá trang Cảm hứng
            </Button>
            <Button kind="ghost" onClick={openPosterLightbox}>
              Xem Poster kích thước lớn
            </Button>
          </div>
        </div>
        <div className="poster-spotlight-wrap">
          <PosterSpotlightCard
            compact
            badgeText="BRAND POSTER"
            onOpenLightbox={openPosterLightbox}
          />
        </div>
      </section>
      <section className="section values">
        <p className="eyebrow">Our direction</p>
        <div>
          <h2>
            Không chỉ bán màu.
            <br />
            Chúng tôi mở lối cho ý tưởng.
          </h2>
          <p>
            Tinh thần Bold Pop Art, graffiti và editorial đương đại kết hợp
            thành một hệ sinh thái thân thiện, trực quan cho sinh viên, họa sĩ
            minh họa và người mới bắt đầu.
          </p>
        </div>
        <div className="value-grid">
          <article>
            <b>01</b>
            <h3>Bold</h3>
            <p>Dám chọn màu, dám tạo dấu ấn.</p>
          </article>
          <article>
            <b>02</b>
            <h3>Open</h3>
            <p>Dễ tiếp cận cho mọi cấp độ.</p>
          </article>
          <article>
            <b>03</b>
            <h3>Creative</h3>
            <p>Luôn khơi mở cách làm mới.</p>
          </article>
        </div>
      </section>
    </div>
  )
}

function Footer({ go }: { go: (p: Page) => void }) {
  const [subscribed, setSubscribed] = useState(false)
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-brand">
          <img src="/assets/marko-logo-dark.png" alt="MARKO-ART" />
          <p>
            Creative Color Lab
            <br />
            Where Colors Become Creativity.
          </p>
        </div>
        <div>
          <b>Khám phá</b>
          <button onClick={() => go("products")}>Sản phẩm</button>
          <button onClick={() => go("colors")}>Bảng màu</button>
          <button onClick={() => go("gallery")}>Gallery sáng tạo</button>
          <button onClick={() => go("compare")}>So sánh</button>
        </div>
        <div>
          <b>MARKO-ART</b>
          <button onClick={() => go("about")}>Về chúng tôi</button>
          <button onClick={() => go("technology")}>Công nghệ</button>
          <button onClick={() => go("support")}>Hỗ trợ người dùng</button>
          <button onClick={() => go("policies")}>Chính sách</button>
        </div>
        <div className="newsletter">
          <b>Nhận màu mới vào hộp thư.</b>
          <p>Cập nhật cảm hứng và những câu chuyện từ Creative Color Lab.</p>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              setSubscribed(true)
            }}
          >
            <input required type="email" placeholder="Email của bạn" />
            <button aria-label="Đăng ký" type="submit">
              <Icon name="arrow" />
            </button>
          </form>
          <small>
            {subscribed
              ? "Đăng ký mẫu thành công — không có email thật được gửi."
              : "Bằng việc đăng ký, bạn đồng ý nhận nội dung mẫu."}
          </small>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 MARKO-ART. Student concept project.</span>
        <span>Instagram · Behance · TikTok</span>
      </div>
    </footer>
  )
}

export default App
