export type ArisanCategory = 'Keluarga' | 'Sahabat' | 'Kantor' | 'Komunitas';
export type DrawMethod = 'Acak' | 'Urut';
export type PaymentStatus = 'paid' | 'pending';
export type ArisanStatus = 'Sedang Berjalan' | 'Selesai' | 'Menunggu Anggota';
export type MainTab = 'beranda' | 'arisan' | 'transaksi' | 'pesan' | 'profil';

export type ActiveView =
  | { type: 'tab'; tab: MainTab }
  | { type: 'detail'; arisanId: string }
  | { type: 'buat' }
  | { type: 'notifikasi' };

export interface ArisanMember {
  id: string;
  name: string;
  isCurrentUser?: boolean;
  avatarVariant: 'sinta' | 'budi' | 'dewi' | 'rina' | 'andi' | 'hendra' | 'maya' | 'fajar';
  phone: string;
  paymentStatus: PaymentStatus;
  paidAt?: string;
  paymentMethod?: string;
  hasWon: boolean;
  wonRound?: number;
  orderNumber: number;
}

export interface RoundDrawRecord {
  round: number;
  winnerId: string;
  winnerName: string;
  winnerAvatar: ArisanMember['avatarVariant'];
  drawnAt: string;
  payoutAmount: number;
  method: DrawMethod;
  eligibleCount: number;
  verificationCode: string;
}

export interface ArisanGroup {
  id: string;
  name: string;
  category: ArisanCategory;
  illustrationVariant: 'keluarga' | 'sahabat' | 'rt' | 'karyawan' | 'komunitas';
  nominalPerMember: number;
  totalMembers: number;
  currentRound: number;
  totalRounds: number;
  dueDate: string; // YYYY-MM-DD
  startDate: string; // YYYY-MM-DD
  drawMethod: DrawMethod;
  status: ArisanStatus;
  description: string;
  isJoined: boolean;
  adminName: string;
  members: ArisanMember[];
  drawHistory: RoundDrawRecord[];
}

export interface TransactionRecord {
  id: string;
  referenceNo: string;
  arisanId: string;
  arisanName: string;
  round: number;
  type: 'setoran' | 'menang';
  title: string;
  amount: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  method: string;
  status: 'Berhasil' | 'Terverifikasi';
  memberName: string;
}

export interface NotificationItem {
  id: string;
  category: 'arisan' | 'pembayaran';
  kind: 'success' | 'reminder' | 'winner' | 'member' | 'message';
  title: string;
  description: string;
  timestampLabel: string;
  timeLabel: string;
  isRead: boolean;
  arisanId?: string;
  actionType?: 'pay' | 'detail' | 'chat';
}

export interface ChatMessage {
  id: string;
  arisanId: string;
  senderName: string;
  avatarVariant: ArisanMember['avatarVariant'];
  isCurrentUser?: boolean;
  text: string;
  time: string;
  dateLabel: string;
  isSystemAnnouncement?: boolean;
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  isPrimary: boolean;
}

export interface UserProfile {
  name: string;
  shortName: string;
  memberSince: string;
  verified: boolean;
  phone: string;
  email: string;
  autoMonthlyReminder: boolean;
  reminderDaysBefore: number;
  requirePinForDraw: boolean;
  bankAccounts: BankAccount[];
}
