import { BrandPaw } from '@/components/BookingUI';
import washStandard from '@/assets/pricing/wash-standard-crop.webp.asset.json';
import washPremium from '@/assets/pricing/wash-premium-crop.webp.asset.json';
import catStandard from '@/assets/pricing/cat-standard-crop.webp.asset.json';
import catPremium from '@/assets/pricing/cat-premium-crop.webp.asset.json';
import groomingStandard from '@/assets/pricing/grooming-standard-crop.webp.asset.json';
import groomingPremium from '@/assets/pricing/grooming-premium-crop.webp.asset.json';
import extrasCare from '@/assets/pricing/extras-care-crop.webp.asset.json';
import boardingRest from '@/assets/pricing/boarding-rest-crop.webp.asset.json';
import groomingMascot from '@/assets/grooming-mascot.webp.asset.json';
import boardingMascot from '@/assets/boarding-mascot.png.asset.json';

export type PriceRow = { label: string; sub?: string; values: string[]; accent?: boolean };
export type ServiceMenuId = 'wash' | 'cat' | 'grooming' | 'boarding' | 'extras';
export type ServiceMenu = {
  id: ServiceMenuId; title: string; subtitle: string; labelHeader: string;
  columns: string[]; rows: PriceRow[]; notes: string[]; action: 'book' | 'consult';
};

const portraits: Record<string, string[]> = {
  wash: [washStandard.url, washPremium.url],
  cat: [catStandard.url, catPremium.url],
  grooming: [groomingStandard.url, groomingPremium.url],
};

function PriceTable({ menu, rows = menu.rows }: { menu: ServiceMenu; rows?: PriceRow[] }) {
  return (
    <div className="price-table" style={{ gridTemplateColumns: `minmax(0,1fr) repeat(${menu.columns.length}, max-content)` }}>
      <div className="price-table-heading">
        <span>{menu.id === 'extras' ? '项目' : menu.labelHeader}</span>
        {menu.columns.map(column => <span key={column} className="text-right">{column}</span>)}
      </div>
      {rows.map(row => (
        <div key={row.label} className={`price-table-row ${row.sub ? 'price-room-row' : ''}`}>
          <span>{row.label}{row.sub && <small>{row.sub}</small>}</span>
          {row.values.map((value, i) => <span key={i} className={`price-amount ${row.accent && value !== '另行报价' ? 'price-surcharge' : ''}`}>{value}</span>)}
        </div>
      ))}
    </div>
  );
}

type FeaturedItem = {
  id: string;
  title: string;
  slogan: string;
  price: string;
  unit: string;
  photo: string;
  recommended: boolean;
  service?: 'standard' | 'premium';
};

const FEATURED_BY_MENU: Record<Exclude<ServiceMenuId, 'extras'>, { label: string; items: FeaturedItem[] }> = {
  wash: {
    label: '狗狗洗护',
    items: [
      { id: 'wash-standard', title: '标准洗', slogan: '日常洁净洗护，不含刷牙', price: '80', unit: '起', photo: washStandard.url, recommended: false, service: 'standard' },
      { id: 'wash-premium', title: '精致洗', slogan: '星级全面护理采用韩国进口hyponic香波，配方更天然温和，防过敏。', price: '98', unit: '起', photo: washPremium.url, recommended: true, service: 'premium' },
    ],
  },
  cat: {
    label: '猫咪洗护',
    items: [
      { id: 'cat-standard', title: '标准洗', slogan: '日常洁净洗护，不含刷牙', price: '68', unit: '起', photo: catStandard.url, recommended: false, service: 'standard' },
      { id: 'cat-premium', title: '精致洗', slogan: '星级全面护理采用韩国进口hyponic香波，配方更天然温和，防过敏。', price: '88', unit: '起', photo: catPremium.url, recommended: true, service: 'premium' },
    ],
  },
  grooming: {
    label: '美容造型',
    items: [
      { id: 'grooming-standard', title: '标准', slogan: '含基础洗护与日常修剪，保持整洁清爽', price: '120', unit: '起', photo: groomingStandard.url, recommended: false, service: 'standard' },
      { id: 'grooming-premium', title: '精致', slogan: '含星级洗护与全身精细造型剪毛，贴合品种轮廓', price: '180', unit: '起', photo: groomingPremium.url, recommended: true, service: 'premium' },
    ],
  },
  boarding: {
    label: '寄养住宿',
    items: [
      { id: 'boarding-stay', title: '寄养住宿', slogan: '独立舒适房型，定时巡护与喂食记录', price: '80', unit: '/天 起', photo: boardingRest.url, recommended: false },
    ],
  },
};

export function FeaturedPriceCards({
  menuId,
  onOpenPrices,
}: {
  menuId: Exclude<ServiceMenuId, 'extras'>;
  onOpenPrices: (service?: 'standard' | 'premium') => void;
}) {
  const group = FEATURED_BY_MENU[menuId];

  return (
    <div className="price-featured popular-price-panel">
      <div className="price-featured-header">
        <h3 className="price-featured-heading">热门服务</h3>
        <div className="price-featured-label">
          <span className="price-featured-current">{group.label}</span>
          <img
            src={menuId === 'boarding' ? boardingMascot.url : groomingMascot.url}
            alt=""
            aria-hidden="true"
            className="price-featured-mascot"
            draggable={false}
          />
        </div>
      </div>
      <div className="price-featured-list">
        {group.items.map((item) => (
          <article key={item.id} className="price-featured-card">
            <div className="price-featured-media">
              <img src={item.photo} alt={item.title} className="price-featured-photo" />
            </div>
            <div className="price-featured-body">
              <div>
                <div className="price-featured-title-row">
                  <h4 className="price-featured-title">{item.title}</h4>
                  {item.recommended && <span className="price-recommendation">推荐</span>}
                </div>
                <p className="price-featured-slogan">{item.slogan}</p>
              </div>
              <div className="price-featured-footer">
                <p className="price-featured-price">
                  <span className="price-featured-currency">¥</span>
                  <span className="price-featured-num">{item.price}</span>
                  <span className="price-featured-unit">{item.unit}</span>
                </p>
                <button type="button" onClick={() => onOpenPrices(item.service)} className="price-featured-cta">
                  价目表
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function PriceMenu({ menu }: { menu: ServiceMenu }) {
  const photos = portraits[menu.id];
  return (
    <>
      <header className="price-title">
        <h3>{menu.title}</h3>
        {menu.id === 'wash' && <p className="price-scope">短毛／梗犬</p>}
        <p className="price-subtitle">{menu.id === 'extras' ? 'À LA CARTE SERVICES' : menu.subtitle}</p>
        <div className="price-title-rule" aria-hidden="true"><span /><BrandPaw size={18} /><span /></div>
      </header>
      {photos && (
        <div className="price-service-headings">
          {menu.columns.map((column, i) => (
            <div key={column} className="price-service-heading">
              <img src={photos[i]} alt="" className="price-portrait" />
              <div><p>{column}</p>{i === 1 && <span className="price-recommendation">推荐</span>}</div>
            </div>
          ))}
        </div>
      )}
      {menu.id === 'extras' ? (
        <>
          <div className="price-extras-columns"><PriceTable menu={menu} rows={menu.rows.slice(0, 5)} /><PriceTable menu={menu} rows={menu.rows.slice(5)} /></div>
          <img className="price-extras-photo" src={extrasCare.url} alt="狗狗梳理毛发" />
        </>
      ) : menu.id === 'boarding' ? (
        <div className="price-boarding-layout"><PriceTable menu={menu} /><img className="price-boarding-photo" src={boardingRest.url} alt="狗狗盖着被子休息" /></div>
      ) : <PriceTable menu={menu} />}
    </>
  );
}