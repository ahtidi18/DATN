/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, createContext, useContext, FormEvent } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import { 
  Search, 
  Calendar, 
  MapPin, 
  Clock, 
  User, 
  LogOut, 
  Menu, 
  X, 
  Plus, 
  ChevronRight, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Activity,
  Trophy,
  History
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, addDays, isSameDay } from 'date-fns';
import { cn } from './lib/utils';

// --- Types ---

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'owner' | 'admin';
  phone?: string;
}

interface Pitch {
  id: string;
  name: string;
  location: string;
  pricePerHour: number;
  type: '5-a-side' | '7-a-side' | '11-a-side';
  imageUrl?: string;
  description?: string;
  ownerId: string;
}

interface Booking {
  id: string;
  pitchId: string;
  userId: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  totalPrice: number;
  createdAt: string;
  pitchName?: string;
}

// --- Mock Data ---

const INITIAL_PITCHES: Pitch[] = [
  {
    id: 'p1',
    name: "Sân Bóng Chảo Lửa",
    location: "30 Phan Thúc Duyện, Phường 4, Tân Bình, TP.HCM",
    pricePerHour: 300000,
    type: "7-a-side",
    imageUrl: "https://picsum.photos/seed/chaolua/800/600",
    description: "Sân bóng trung tâm, mặt cỏ đẹp, đèn cực sáng.",
    ownerId: "system"
  },
  {
    id: 'p2',
    name: "Sân Bóng Kỳ Hòa",
    location: "796 Sư Vạn Hạnh, Phường 12, Quận 10, TP.HCM",
    pricePerHour: 250000,
    type: "5-a-side",
    imageUrl: "https://picsum.photos/seed/kyhoa/800/600",
    description: "Không gian thoáng mát, có bãi đậu xe rộng.",
    ownerId: "system"
  },
  {
    id: 'p3',
    name: "Sân Bóng Đại Học Y Dược",
    location: "41 Đặng Văn Bi, Bình Thọ, Thủ Đức, TP.HCM",
    pricePerHour: 400000,
    type: "11-a-side",
    imageUrl: "https://picsum.photos/seed/yduoc/800/600",
    description: "Sân 11 người tiêu chuẩn, cỏ tự nhiên.",
    ownerId: "system"
  }
];

// --- Context ---

const AuthContext = createContext<{
  user: any | null;
  profile: UserProfile | null;
  loading: boolean;
  signIn: () => Promise<void>;
  logout: () => Promise<void>;
}>({
  user: null,
  profile: null,
  loading: true,
  signIn: async () => {},
  logout: async () => {},
});

const useAuth = () => useContext(AuthContext);

const PitchContext = createContext<{
  pitches: Pitch[];
  addPitch: (pitch: Omit<Pitch, 'id'>) => void;
  updatePitch: (pitch: Pitch) => void;
  deletePitch: (id: string) => void;
}>({
  pitches: [],
  addPitch: () => {},
  updatePitch: () => {},
  deletePitch: () => {},
});

const usePitches = () => useContext(PitchContext);

// --- Components ---

const Navbar = () => {
  const { user, profile, logout, signIn } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 text-green-600 font-bold text-xl">
              <Activity className="w-8 h-8" />
              <span className="hidden sm:inline">Sân Cỏ Phủi</span>
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-gray-600 hover:text-green-600 font-medium">Tìm Sân</Link>
            {user ? (
              <>
                <Link to="/my-bookings" className="text-gray-600 hover:text-green-600 font-medium">Lịch Đặt</Link>
                {profile?.role === 'owner' && (
                  <Link to="/owner-dashboard" className="text-gray-600 hover:text-green-600 font-medium">Quản Lý Sân</Link>
                )}
                <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">{profile?.name}</p>
                    <p className="text-xs text-gray-500 capitalize">{profile?.role}</p>
                  </div>
                  <button 
                    onClick={logout}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </>
            ) : (
              <button 
                onClick={signIn}
                className="bg-green-600 text-white px-6 py-2 rounded-full font-semibold hover:bg-green-700 transition-all shadow-lg shadow-green-100"
              >
                Đăng Nhập
              </button>
            )}
          </div>

          <div className="md:hidden flex items-center">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-gray-500">
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-gray-100 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-2">
              <Link to="/" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 text-gray-600 font-medium">Tìm Sân</Link>
              {user ? (
                <>
                  <Link to="/my-bookings" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 text-gray-600 font-medium">Lịch Đặt</Link>
                  {profile?.role === 'owner' && (
                    <Link to="/owner-dashboard" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 text-gray-600 font-medium">Quản Lý Sân</Link>
                  )}
                  <div className="pt-4 border-t border-gray-100">
                    <p className="px-3 text-sm font-semibold text-gray-900">{profile?.name}</p>
                    <button 
                      onClick={() => { logout(); setIsMenuOpen(false); }}
                      className="w-full text-left px-3 py-2 text-red-500 font-medium flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" /> Đăng Xuất
                    </button>
                  </div>
                </>
              ) : (
                <button 
                  onClick={() => { signIn(); setIsMenuOpen(false); }}
                  className="w-full bg-green-600 text-white px-6 py-2 rounded-lg font-semibold"
                >
                  Đăng Nhập
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const PitchCard: React.FC<{ pitch: Pitch }> = ({ pitch }) => {
  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all"
    >
      <div className="h-48 bg-gray-200 relative">
        <img 
          src={pitch.imageUrl || `https://picsum.photos/seed/${pitch.id}/800/600`} 
          alt={pitch.name}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-green-600 uppercase tracking-wider">
          {pitch.type}
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-bold text-gray-900 mb-1">{pitch.name}</h3>
        <div className="flex items-center gap-1 text-gray-500 text-sm mb-4">
          <MapPin className="w-4 h-4" />
          <span className="truncate">{pitch.location}</span>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 uppercase font-bold">Giá từ</p>
            <p className="text-green-600 font-bold text-lg">
              {pitch.pricePerHour.toLocaleString('vi-VN')}đ<span className="text-xs text-gray-400 font-normal">/giờ</span>
            </p>
          </div>
          <Link 
            to={`/pitch/${pitch.id}`}
            className="bg-gray-900 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-green-600 transition-colors"
          >
            Đặt Ngay
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

const Home = () => {
  const { pitches } = usePitches();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('Tất cả');

  const filteredPitches = pitches.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         p.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'Tất cả' || 
                       (filterType === '5 người' && p.type === '5-a-side') ||
                       (filterType === '7 người' && p.type === '7-a-side') ||
                       (filterType === '11 người' && p.type === '11-a-side');
    return matchesSearch && matchesType;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="relative rounded-3xl overflow-hidden bg-green-600 mb-12 py-16 px-8 md:px-16 text-white">
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-4xl md:text-6xl font-black mb-6 leading-tight">
            Tìm Sân Bóng <br /> Đặt Lịch Trong 30 Giây
          </h1>
          <p className="text-green-50 opacity-90 text-lg mb-8">
            Hệ thống đặt sân bóng đá phủi lớn nhất Việt Nam. <br />
            Nhanh chóng, minh bạch và hoàn toàn miễn phí phí dịch vụ.
          </p>
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Tìm tên sân hoặc khu vực..."
              className="w-full pl-12 pr-4 py-4 rounded-2xl text-gray-900 focus:outline-none focus:ring-4 focus:ring-green-400/30 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-20 pointer-events-none">
          <Activity className="w-full h-full -rotate-12 translate-x-1/4" />
        </div>
      </div>

      <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-black text-gray-900">Sân Bóng Nổi Bật</h2>
        <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 w-full sm:w-auto scrollbar-hide">
          {['Tất cả', '5 người', '7 người', '11 người'].map(filter => (
            <button 
              key={filter} 
              onClick={() => setFilterType(filter)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap",
                filterType === filter ? "bg-green-600 text-white shadow-lg shadow-green-100" : "bg-gray-100 text-gray-600 hover:bg-green-100 hover:text-green-600"
              )}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredPitches.map(pitch => (
          <PitchCard key={pitch.id} pitch={pitch} />
        ))}
        {filteredPitches.length === 0 && (
          <div className="col-span-full py-20 text-center text-gray-400">
            <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p className="text-lg font-medium">Không tìm thấy sân bóng nào phù hợp.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const PitchDetail = () => {
  const { id } = useParams();
  const { user, signIn } = useAuth();
  const { pitches } = usePitches();
  const navigate = useNavigate();
  const pitch = pitches.find(p => p.id === id);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isBooking, setIsBooking] = useState(false);

  useEffect(() => {
    const savedBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    setBookings(savedBookings.filter((b: Booking) => b.pitchId === id && b.date === format(selectedDate, 'yyyy-MM-dd')));
  }, [id, selectedDate]);

  const timeSlots = [
    '06:00', '07:30', '09:00', '10:30', '14:00', '15:30', '17:00', '18:30', '20:00', '21:30'
  ];

  const handleBooking = async () => {
    if (!user) {
      signIn();
      return;
    }
    if (!selectedSlot || !pitch) return;

    setIsBooking(true);
    setTimeout(() => {
      // Calculate end time (90 minutes later)
      const [hours, minutes] = selectedSlot.split(':').map(Number);
      const startDate = new Date();
      startDate.setHours(hours, minutes, 0, 0);
      const endDate = new Date(startDate.getTime() + 90 * 60000);
      const endTime = format(endDate, 'HH:mm');

      const newBooking: Booking = {
        id: Math.random().toString(36).substr(2, 9),
        pitchId: pitch.id,
        pitchName: pitch.name,
        userId: user.id,
        date: format(selectedDate, 'yyyy-MM-dd'),
        startTime: selectedSlot,
        endTime: endTime,
        status: 'pending',
        totalPrice: pitch.pricePerHour * 1.5,
        createdAt: new Date().toISOString(),
      };

      const savedBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
      localStorage.setItem('bookings', JSON.stringify([...savedBookings, newBooking]));
      
      alert('Đặt sân thành công! Vui lòng chờ xác nhận.');
      navigate('/my-bookings');
      setIsBooking(false);
    }, 1000);
  };

  if (!pitch) return <div className="max-w-7xl mx-auto p-8">Sân không tồn tại.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          <Link to="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-green-600 mb-6 font-medium">
            <ChevronRight className="w-4 h-4 rotate-180" /> Quay lại
          </Link>
          
          <div className="rounded-3xl overflow-hidden h-96 mb-8 shadow-2xl">
            <img 
              src={pitch.imageUrl || `https://picsum.photos/seed/${pitch.id}/1200/800`} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-4xl font-black text-gray-900 mb-2">{pitch.name}</h1>
              <div className="flex items-center gap-2 text-gray-500">
                <MapPin className="w-5 h-5 text-green-600" />
                <span className="text-lg">{pitch.location}</span>
              </div>
            </div>
            <div className="bg-green-50 px-6 py-3 rounded-2xl text-center">
              <p className="text-xs text-green-600 font-bold uppercase tracking-widest mb-1">Loại sân</p>
              <p className="text-green-700 font-black text-xl">{pitch.type}</p>
            </div>
          </div>

          <div className="prose prose-green max-w-none text-gray-600">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Mô tả sân</h3>
            <p className="leading-relaxed">
              {pitch.description || "Sân bóng chất lượng cao với mặt cỏ nhân tạo đạt tiêu chuẩn FIFA. Hệ thống chiếu sáng hiện đại, khu vực thay đồ sạch sẽ và bãi đỗ xe rộng rãi. Phù hợp cho các trận đấu giao hữu, giải đấu phong trào."}
            </p>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-xl sticky top-24">
            <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2">
              <Calendar className="w-6 h-6 text-green-600" /> Đặt Lịch Ngay
            </h3>

            <div className="mb-8">
              <p className="text-sm font-bold text-gray-400 uppercase mb-4">Chọn ngày</p>
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {[0, 1, 2, 3, 4, 5, 6].map(i => {
                  const date = addDays(new Date(), i);
                  const active = isSameDay(date, selectedDate);
                  return (
                    <button
                      key={i}
                      onClick={() => setSelectedDate(date)}
                      className={cn(
                        "flex-shrink-0 w-16 py-3 rounded-2xl flex flex-col items-center transition-all",
                        active ? "bg-green-600 text-white shadow-lg shadow-green-200" : "bg-gray-50 text-gray-500 hover:bg-gray-100"
                      )}
                    >
                      <span className="text-[10px] font-bold uppercase">{format(date, 'EEE')}</span>
                      <span className="text-lg font-black">{format(date, 'dd')}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mb-8">
              <p className="text-sm font-bold text-gray-400 uppercase mb-4">Chọn khung giờ (90 phút)</p>
              <div className="grid grid-cols-2 gap-3">
                {timeSlots.map(slot => {
                  const isBooked = bookings.some(b => b.startTime === slot && b.status !== 'cancelled');
                  const active = selectedSlot === slot;
                  return (
                    <button
                      key={slot}
                      disabled={isBooked}
                      onClick={() => setSelectedSlot(slot)}
                      className={cn(
                        "py-3 rounded-xl text-sm font-bold border-2 transition-all flex items-center justify-center gap-2",
                        isBooked ? "bg-gray-100 text-gray-300 border-transparent cursor-not-allowed" :
                        active ? "bg-green-50 border-green-600 text-green-600" : "bg-white border-gray-100 text-gray-600 hover:border-green-200"
                      )}
                    >
                      <Clock className="w-4 h-4" />
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6 mb-8">
              <div className="flex justify-between mb-2">
                <span className="text-gray-500">Giá sân (90 phút)</span>
                <span className="font-bold">{(pitch.pricePerHour * 1.5).toLocaleString('vi-VN')}đ</span>
              </div>
              <div className="flex justify-between text-lg">
                <span className="font-black">Tổng cộng</span>
                <span className="font-black text-green-600">{(pitch.pricePerHour * 1.5).toLocaleString('vi-VN')}đ</span>
              </div>
            </div>

            <button
              disabled={!selectedSlot || isBooking}
              onClick={handleBooking}
              className={cn(
                "w-full py-4 rounded-2xl font-black text-lg transition-all shadow-xl",
                !selectedSlot ? "bg-gray-100 text-gray-400 cursor-not-allowed" : "bg-green-600 text-white hover:bg-green-700 shadow-green-100"
              )}
            >
              {isBooking ? "Đang xử lý..." : "Xác Nhận Đặt Sân"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const MyBookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const savedBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    setBookings(savedBookings.filter((b: Booking) => b.userId === user.id));
    setLoading(false);
  }, [user]);

  if (!user) return <div className="max-w-7xl mx-auto p-8">Vui lòng đăng nhập để xem lịch đặt.</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-black text-gray-900 mb-8 flex items-center gap-3">
        <History className="w-8 h-8 text-green-600" /> Lịch Sử Đặt Sân
      </h1>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <div key={i} className="h-24 bg-gray-100 animate-pulse rounded-2xl" />)}
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(booking => (
            <div key={booking.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center",
                  booking.status === 'confirmed' ? "bg-green-100 text-green-600" :
                  booking.status === 'cancelled' ? "bg-red-100 text-red-600" : "bg-orange-100 text-orange-600"
                )}>
                  {booking.status === 'confirmed' ? <CheckCircle className="w-6 h-6" /> :
                   booking.status === 'cancelled' ? <XCircle className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{booking.pitchName || "Sân bóng"}</h3>
                  <p className="text-sm text-gray-500 flex items-center gap-2">
                    <Calendar className="w-3 h-3" /> {booking.date} 
                    <span className="text-gray-300">|</span> 
                    <Clock className="w-3 h-3" /> {booking.startTime}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between md:justify-end gap-6">
                <div className="text-right">
                  <p className="text-xs text-gray-400 uppercase font-bold">Thanh toán</p>
                  <p className="font-bold text-gray-900">{booking.totalPrice.toLocaleString('vi-VN')}đ</p>
                </div>
                <div className={cn(
                  "px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                  booking.status === 'confirmed' ? "bg-green-100 text-green-700" :
                  booking.status === 'cancelled' ? "bg-red-100 text-red-700" : "bg-orange-100 text-orange-700"
                )}>
                  {booking.status === 'confirmed' ? "Đã xác nhận" :
                   booking.status === 'cancelled' ? "Đã hủy" : "Chờ xác nhận"}
                </div>
              </div>
            </div>
          ))}
          {bookings.length === 0 && (
            <div className="text-center py-20 text-gray-400">
              <p>Bạn chưa có lịch đặt sân nào.</p>
              <Link to="/" className="text-green-600 font-bold mt-2 inline-block">Tìm sân ngay</Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const OwnerDashboard = () => {
  const { user, profile } = useAuth();
  const { pitches, addPitch, deletePitch } = usePitches();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newPitch, setNewPitch] = useState({
    name: '',
    location: '',
    pricePerHour: 200000,
    type: '5-a-side' as Pitch['type'],
    description: '',
    imageUrl: ''
  });

  const myPitches = pitches.filter(p => p.ownerId === user?.id || p.ownerId === 'system');
  const myPitchIds = myPitches.map(p => p.id);

  const stats = {
    totalPitches: myPitches.length,
    pendingBookings: bookings.filter(b => b.status === 'pending').length,
    totalRevenue: bookings
      .filter(b => b.status === 'confirmed')
      .reduce((sum, b) => sum + b.totalPrice, 0)
  };

  useEffect(() => {
    const savedBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    // Filter bookings that belong to my pitches
    setBookings(savedBookings.filter((b: Booking) => myPitchIds.includes(b.pitchId)));
  }, [pitches, user]);

  const handleStatusUpdate = (bookingId: string, status: 'confirmed' | 'cancelled') => {
    const savedBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    const updatedBookings = savedBookings.map((b: Booking) => b.id === bookingId ? { ...b, status } : b);
    localStorage.setItem('bookings', JSON.stringify(updatedBookings));
    setBookings(updatedBookings.filter((b: Booking) => myPitchIds.includes(b.pitchId)));
  };

  const handleAddPitch = (e: FormEvent) => {
    e.preventDefault();
    addPitch(newPitch);
    setIsModalOpen(false);
    setNewPitch({
      name: '',
      location: '',
      pricePerHour: 200000,
      type: '5-a-side',
      description: '',
      imageUrl: ''
    });
  };

  if (profile?.role !== 'owner' && profile?.role !== 'admin') return <div className="p-8">Bạn không có quyền truy cập trang này.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <h1 className="text-4xl font-black text-gray-900">Quản Lý Sân Bóng</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-green-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-green-700 transition-all shadow-lg shadow-green-100"
        >
          <Plus className="w-5 h-5" /> Thêm Sân Mới
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <p className="text-sm font-bold text-gray-400 uppercase mb-1">Tổng số sân</p>
          <p className="text-3xl font-black text-gray-900">{stats.totalPitches}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <p className="text-sm font-bold text-gray-400 uppercase mb-1">Yêu cầu chờ</p>
          <p className="text-3xl font-black text-orange-500">{stats.pendingBookings}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <p className="text-sm font-bold text-gray-400 uppercase mb-1">Doanh thu (đã xác nhận)</p>
          <p className="text-3xl font-black text-green-600">{stats.totalRevenue.toLocaleString('vi-VN')}đ</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-1">
          <h2 className="text-xl font-bold mb-6">Sân của tôi ({myPitches.length})</h2>
          <div className="space-y-4">
            {myPitches.map(pitch => (
              <div key={pitch.id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between gap-4 group">
                <div className="flex items-center gap-4">
                  <img src={pitch.imageUrl || `https://picsum.photos/seed/${pitch.id}/200/200`} className="w-16 h-16 rounded-xl object-cover" />
                  <div>
                    <h3 className="font-bold">{pitch.name}</h3>
                    <p className="text-xs text-gray-500">{pitch.type}</p>
                  </div>
                </div>
                <button 
                  onClick={() => deletePitch(pitch.id)}
                  className="p-2 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold mb-6">Yêu cầu đặt sân mới</h2>
          <div className="space-y-4">
            {bookings.filter(b => b.status === 'pending').map(booking => (
              <div key={booking.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-orange-100 text-orange-600 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Mới</span>
                    <h3 className="font-bold text-lg">{booking.pitchName}</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-sm text-gray-500">
                    <p className="flex items-center gap-2"><Calendar className="w-4 h-4" /> {booking.date}</p>
                    <p className="flex items-center gap-2"><Clock className="w-4 h-4" /> {booking.startTime}</p>
                    <p className="flex items-center gap-2"><User className="w-4 h-4" /> Khách: {booking.userId.slice(0, 5)}...</p>
                    <p className="font-bold text-gray-900">{booking.totalPrice.toLocaleString('vi-VN')}đ</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleStatusUpdate(booking.id, 'confirmed')}
                    className="flex-1 md:flex-none bg-green-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-green-700 transition-all"
                  >
                    Xác nhận
                  </button>
                  <button 
                    onClick={() => handleStatusUpdate(booking.id, 'cancelled')}
                    className="flex-1 md:flex-none border-2 border-gray-100 text-gray-400 px-6 py-2 rounded-xl font-bold hover:bg-red-50 hover:text-red-500 hover:border-red-100 transition-all"
                  >
                    Từ chối
                  </button>
                </div>
              </div>
            ))}
            {bookings.filter(b => b.status === 'pending').length === 0 && (
              <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 text-gray-400">
                <p>Không có yêu cầu mới nào.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Pitch Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
            >
              <div className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-black text-gray-900">Thêm Sân Bóng Mới</h2>
                  <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                    <X className="w-6 h-6" />
                  </button>
                </div>
                <form onSubmit={handleAddPitch} className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Tên sân</label>
                    <input 
                      required
                      type="text" 
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none"
                      value={newPitch.name}
                      onChange={e => setNewPitch({...newPitch, name: e.target.value})}
                      placeholder="VD: Sân bóng mini A"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Địa chỉ</label>
                    <input 
                      required
                      type="text" 
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none"
                      value={newPitch.location}
                      onChange={e => setNewPitch({...newPitch, location: e.target.value})}
                      placeholder="VD: 123 Đường ABC, Quận X"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Giá / giờ (VNĐ)</label>
                      <input 
                        required
                        type="number" 
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none"
                        value={newPitch.pricePerHour}
                        onChange={e => setNewPitch({...newPitch, pricePerHour: parseInt(e.target.value)})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Loại sân</label>
                      <select 
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none"
                        value={newPitch.type}
                        onChange={e => setNewPitch({...newPitch, type: e.target.value as any})}
                      >
                        <option value="5-a-side">Sân 5</option>
                        <option value="7-a-side">Sân 7</option>
                        <option value="11-a-side">Sân 11</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Mô tả</label>
                    <textarea 
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none h-24 resize-none"
                      value={newPitch.description}
                      onChange={e => setNewPitch({...newPitch, description: e.target.value})}
                      placeholder="Mô tả ngắn về sân..."
                    />
                  </div>
                  <button 
                    type="submit"
                    className="w-full bg-green-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-green-700 transition-all shadow-lg shadow-green-100 mt-4"
                  >
                    Tạo Sân Ngay
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [showRoleModal, setShowRoleModal] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('mock_user');
    if (savedUser) {
      const u = JSON.parse(savedUser);
      setUser(u);
      setProfile({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
      });
    }

    // Initialize pitches
    const savedPitches = localStorage.getItem('pitches');
    if (savedPitches) {
      setPitches(JSON.parse(savedPitches));
    } else {
      localStorage.setItem('pitches', JSON.stringify(INITIAL_PITCHES));
      setPitches(INITIAL_PITCHES);
    }

    setLoading(false);
  }, []);

  const addPitch = (pitchData: Omit<Pitch, 'id' | 'ownerId'>) => {
    const newPitch: Pitch = {
      ...pitchData,
      id: Math.random().toString(36).substr(2, 9),
      ownerId: user?.id || 'system',
      imageUrl: pitchData.imageUrl || `https://picsum.photos/seed/${Math.random()}/800/600`
    };
    const updatedPitches = [...pitches, newPitch];
    localStorage.setItem('pitches', JSON.stringify(updatedPitches));
    setPitches(updatedPitches);
  };

  const updatePitch = (updatedPitch: Pitch) => {
    const updatedPitches = pitches.map(p => p.id === updatedPitch.id ? updatedPitch : p);
    localStorage.setItem('pitches', JSON.stringify(updatedPitches));
    setPitches(updatedPitches);
  };

  const deletePitch = (id: string) => {
    const updatedPitches = pitches.filter(p => p.id !== id);
    localStorage.setItem('pitches', JSON.stringify(updatedPitches));
    setPitches(updatedPitches);
  };

  const signIn = async () => {
    setShowRoleModal(true);
  };

  const handleRoleSelect = (role: 'user' | 'owner') => {
    const mockUser = {
      id: role === 'owner' ? 'u1' : 'u2',
      name: role === 'owner' ? 'Chủ Sân Nguyễn Văn A' : 'Cầu Thủ Trần Văn B',
      email: 'vanhuy20112020@gmail.com',
      role: role,
    };
    localStorage.setItem('mock_user', JSON.stringify(mockUser));
    setUser(mockUser);
    setProfile({
      id: mockUser.id,
      name: mockUser.name,
      email: mockUser.email,
      role: mockUser.role as any,
    });
    setShowRoleModal(false);
  };

  const logout = async () => {
    localStorage.removeItem('mock_user');
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signIn, logout }}>
      <PitchContext.Provider value={{ pitches, addPitch, updatePitch, deletePitch }}>
        <Router>
          <div className="min-h-screen bg-[#FDFDFD] font-sans text-gray-900 selection:bg-green-100 selection:text-green-900">
            <Navbar />
            <main>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/pitch/:id" element={<PitchDetail />} />
                <Route path="/my-bookings" element={<MyBookings />} />
                <Route path="/owner-dashboard" element={<OwnerDashboard />} />
              </Routes>
            </main>

            {/* Role Selection Modal */}
            <AnimatePresence>
              {showRoleModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setShowRoleModal(false)}
                    className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
                  />
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden p-8 text-center"
                  >
                    <h2 className="text-2xl font-black text-gray-900 mb-2">Đăng Nhập Demo</h2>
                    <p className="text-gray-500 mb-8">Chọn vai trò bạn muốn trải nghiệm</p>
                    <div className="grid gap-4">
                      <button 
                        onClick={() => handleRoleSelect('user')}
                        className="flex items-center justify-between p-4 rounded-2xl border-2 border-gray-100 hover:border-green-600 hover:bg-green-50 transition-all group"
                      >
                        <div className="text-left">
                          <p className="font-black text-gray-900">Cầu Thủ</p>
                          <p className="text-xs text-gray-500">Tìm và đặt sân bóng</p>
                        </div>
                        <User className="w-6 h-6 text-gray-300 group-hover:text-green-600" />
                      </button>
                      <button 
                        onClick={() => handleRoleSelect('owner')}
                        className="flex items-center justify-between p-4 rounded-2xl border-2 border-gray-100 hover:border-green-600 hover:bg-green-50 transition-all group"
                      >
                        <div className="text-left">
                          <p className="font-black text-gray-900">Chủ Sân</p>
                          <p className="text-xs text-gray-500">Quản lý sân và lịch đặt</p>
                        </div>
                        <Activity className="w-6 h-6 text-gray-300 group-hover:text-green-600" />
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
            
            <footer className="bg-gray-900 text-white py-16 mt-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
                <div className="col-span-1 md:col-span-2">
                  <Link to="/" className="flex items-center gap-2 text-green-500 font-bold text-2xl mb-6">
                    <Activity className="w-10 h-10" />
                    <span>Sân Cỏ Phủi</span>
                  </Link>
                  <p className="text-gray-400 max-w-sm mb-8">
                    Nền tảng đặt sân bóng đá phủi hàng đầu. Kết nối đam mê, nâng tầm phong trào bóng đá Việt Nam.
                  </p>
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-green-600 transition-colors cursor-pointer"><Trophy className="w-5 h-5" /></div>
                    <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-green-600 transition-colors cursor-pointer"><Activity className="w-5 h-5" /></div>
                  </div>
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-6">Dành cho cầu thủ</h4>
                  <ul className="space-y-4 text-gray-400">
                    <li><Link to="/" className="hover:text-white transition-colors">Tìm sân gần đây</Link></li>
                    <li><Link to="/my-bookings" className="hover:text-white transition-colors">Lịch sử đặt sân</Link></li>
                    <li><button onClick={signIn} className="hover:text-white transition-colors">Đăng nhập</button></li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-6">Dành cho chủ sân</h4>
                  <ul className="space-y-4 text-gray-400">
                    <li><Link to="/owner-dashboard" className="hover:text-white transition-colors">Đăng ký chủ sân</Link></li>
                    <li><Link to="/owner-dashboard" className="hover:text-white transition-colors">Quản lý đặt lịch</Link></li>
                    <li><Link to="/" className="hover:text-white transition-colors">Hợp tác quảng cáo</Link></li>
                  </ul>
                </div>
              </div>
              <div className="border-t border-gray-800 mt-16 pt-8 text-center text-gray-500 text-sm">
                <p>© 2026 Sân Cỏ Phủi. All rights reserved. Made with ❤️ for Vietnamese Football.</p>
              </div>
            </div>
          </footer>
        </div>
      </Router>
      </PitchContext.Provider>
    </AuthContext.Provider>
  );
}
