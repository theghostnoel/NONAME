import { useEffect, useState, useRef } from 'react';
import Papa from 'papaparse';
import { Play, ExternalLink, Info, AlertTriangle, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SheetData {
  link1: string;       // Original video
  image: string;       // Imgur link
  link2: string;       // Trap link
  introduce1: string;  // Title (Tập 1, etc)
  linkIntroduce: string; // Owner web
  introduce2: string;  // CTA
}

export default function App() {
  const [data, setData] = useState<SheetData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPopupWarning, setShowPopupWarning] = useState(false);
  const videoTabRef = useRef<Window | null>(null);

  const SHEET_URL = "https://docs.google.com/spreadsheets/d/17TeLRKbEagzJ353oU3RqLU_9vYTJK7KDVtePP5JLFLc/export?format=csv";

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Add timestamp to bypass browser cache and get real-time data
        const cacheBuster = new Date().getTime();
        const response = await fetch(`${SHEET_URL}&t=${cacheBuster}`);
        const csvText = await response.text();
        
        Papa.parse(csvText, {
          header: false, // Sheets CSV often has headers but let's be safe and map manually if needed or skip first row
          skipEmptyLines: true,
          complete: (results) => {
            // Mapping based on user description:
            // Col 0: LINK 1
            // Col 1: IMAGE
            // Col 2: LINK 2
            // Col 3: INTRODUCE 1
            // Col 4: LINK INTRODUCE
            // Col 5: INTRODUCE 2
            
            const rows = results.data as string[][];
            // Skip header if it exists (check if first row is "LINK 1")
            const startIndex = rows[0][0].toUpperCase() === "LINK 1" ? 1 : 0;
            
            const mappedData: SheetData[] = rows.slice(startIndex).map(row => ({
              link1: row[0] || "",
              image: row[1] || "",
              link2: row[2] || "",
              introduce1: row[3] || "",
              linkIntroduce: row[4] || "",
              introduce2: row[5] || ""
            })).filter(item => item.link1 && item.image);

            setData(mappedData);
            setLoading(false);
          },
          error: (err: Error) => {
            setError(err.message);
            setLoading(false);
          }
        });
      } catch (err) {
        setError("Không thể tải dữ liệu từ Google Sheet. Vui lòng kiểm tra lại kết nối.");
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const formatUrl = (url: string) => {
    if (!url) return "";
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `https://${url}`;
  };

  const handleTrapClick = (item: SheetData) => {
    const link1 = formatUrl(item.link1);
    const link2 = formatUrl(item.link2);

    // We try to open Link 1 (Video) first, then Link 2 (Trap)
    const videoWin = window.open(link1, '_blank');
    const trapWin = window.open(link2, '_blank');

    if (!videoWin || !trapWin) {
      setShowPopupWarning(true);
    } else {
      // Mechanics to focus back to video when trap is closed
      const checkStatus = setInterval(() => {
        try {
          if (trapWin.closed) {
            clearInterval(checkStatus);
            videoWin.focus();
          }
        } catch (e) {
          // Cross-origin issues might prevent focusing or checking closed status in some browsers
          // but we try our best
        }
      }, 1000);
    }
  };

  const introData = data[0] || null;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-wanna-pink/10">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-wanna-gold border-t-transparent rounded-full animate-spin"></div>
          <p className="font-medium text-wanna-gold-light animate-pulse">Đang tải vibe Wanna One...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center">
          <AlertTriangle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Oops! Có lỗi xảy ra</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-wanna-gold text-white rounded-full font-semibold hover:bg-wanna-gold-light transition-colors"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col font-sans relative overflow-x-hidden">
      {/* Decorative Stars */}
      <div className="fixed inset-0 pointer-events-none z-0">
        {[...Array(20)].map((_, i) => (
          <div 
            key={i}
            className="star"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              width: `${Math.random() * 4 + 2}px`,
              height: `${Math.random() * 4 + 2}px`,
              backgroundColor: i % 2 === 0 ? '#D4AF37' : '#F4C2C2',
              // @ts-ignore
              '--duration': `${Math.random() * 3 + 2}s`
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex flex-col flex-grow">
        {/* Header */}
        <header className="pt-12 pb-8 px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-6xl font-sans font-bold gold-text tracking-tight mt-4 uppercase">
              Wanna One <span className="font-light italic rose-text mx-2">—</span> <span className="rose-text uppercase">Wanna Go Back</span>
            </h1>
            <p className="text-sm italic opacity-80 mt-2 font-display text-gray-600">
              워너원 – 우리가 함께한 그 시간으로
            </p>
          </motion.div>
        </header>

        {/* Main Content */}
        <main className="flex-grow max-w-7xl mx-auto px-4 py-8 w-full">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {data.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="glass-card flex flex-col cursor-pointer"
                onClick={() => handleTrapClick(item)}
              >
                {/* Image Container */}
                <div className="h-48 bg-gray-200 relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
                    <div className="w-16 h-16 rounded-full border-2 border-white flex items-center justify-center">
                      <div className="w-0 h-0 border-t-[10px] border-t-transparent border-l-[18px] border-l-white border-b-[10px] border-b-transparent ml-1"></div>
                    </div>
                  </div>
                  <img 
                    src={item.image} 
                    alt={item.introduce1}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Content Container */}
                <div className="p-6 flex flex-col justify-between flex-1">
                  <div>
                    <h3 className="text-xl font-semibold gold-text mb-2 line-clamp-1">
                      {item.introduce1}
                    </h3>
                    <p className="text-xs text-gray-500 mb-4 uppercase tracking-widest">
                       Official Collection Highlight
                    </p>
                  </div>
                  <div className="flex justify-between items-center mt-auto pt-4">
                    <span className="text-[10px] uppercase tracking-widest rose-text font-bold">Wannable Choice</span>
                    <button 
                      className="px-5 py-2.5 bg-wanna-rose text-white border-2 border-wanna-rose rounded-full text-xs font-black shadow-md hover:bg-white hover:text-wanna-rose transition-all active:scale-95 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTrapClick(item);
                      }}
                    >
                      WATCH NOW
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </main>

        {/* Marquee/Intro Area */}
        {introData && (
          <div className="sticky bottom-0 z-40 bg-white/70 backdrop-blur-xl py-4 overflow-hidden border-t-2 border-wanna-gold shadow-lg">
            <div className="whitespace-nowrap animate-marquee flex items-center">
              {[...Array(3)].map((_, i) => (
                <span key={i} className="inline-block px-12 text-wanna-rose font-medium text-sm md:text-base tracking-[0.15em] uppercase">
                  ✨ {introData.introduce2} 👉 
                  <a 
                    href={formatUrl(introData.linkIntroduce)} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="ml-2 font-bold hover:text-wanna-gold-dark transition-colors"
                  >
                    {introData.linkIntroduce}
                  </a>
                  <span className="mx-8">✨ TRỌN BỘ KỶ NIỆM WANNA ONE - 11 THÀNH VIÊN - 1 LỜI HỨA ✨ WANNABLE FOREVER ✨</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="py-20 text-center bg-white/10 backdrop-blur-xs flex flex-col items-center">
          <p className="text-gray-400 font-bold text-[10px] uppercase tracking-[0.4em] mb-4">Forever Together</p>
          <div className="h-[2px] w-12 bg-wanna-gold/40 mb-6"></div>
          <p className="text-gray-600 font-semibold mb-2 text-lg">Wanna One Fan Dashboard</p>
          <p className="text-wanna-rose font-medium text-sm flex items-center gap-2">
            Made with <Heart className="w-3 h-3 fill-current inline text-wanna-rose" /> for Wannables • All in I Promise You
          </p>
        </footer>
      </div>

      {/* Popup Warning Modal */}
      <AnimatePresence>
        {showPopupWarning && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowPopupWarning(false)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 max-w-sm w-full relative z-10 shadow-2xl border-4 border-wanna-gold"
            >
              <div className="w-16 h-16 bg-wanna-gold/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Info className="w-8 h-8 text-wanna-gold" />
              </div>
              <h4 className="text-xl font-bold text-center mb-4 text-gray-800">
                Hãy cho phép Popup!
              </h4>
              <p className="text-gray-600 text-center mb-8 text-sm leading-relaxed">
                Trình duyệt của bạn đang chặn popup. Vui lòng nhấn vào biểu tượng <b>"Popup blocked"</b> trên thanh địa chỉ và chọn <b>"Always allow"</b> để xem video và nhận quà nhé!
              </p>
              <button 
                onClick={() => setShowPopupWarning(false)}
                className="w-full py-4 bg-linear-to-r from-wanna-gold to-wanna-gold-light text-white rounded-2xl font-bold shadow-lg hover:shadow-wanna-gold/40 transition-all active:scale-95"
              >
                ĐÃ HIỂU
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 20s linear infinite;
        }
        .animate-marquee:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
}
