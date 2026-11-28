export enum BookingStatus {
  PENDING = '待审核',
  ACCEPTED = '已接受',
  IN_SERVICE = '服务中',
  COMPLETED = '已完成',
  CANCELLED = '已取消'
}

export enum ServiceType {
  PREMIUM_WASH = '精致洗',
  STANDARD_WASH = '标准洗',
  GROOMING = '美容',
  // 寄养：飞书「服务类型」本身就有这个选项；进度板只显示一个「寄养中」状态
  BOARDING = '寄养'
}

export interface WeightRange {
  min: number;
  max: number;
  label: string;
}

export interface ServiceStep {
  id: number;
  name: string;
  durationMinutes: number;
}

export interface ServicePhase {
  id: number;
  name: string;
  steps: ServiceStep[];
  estimatedMinutes: number;
}

export interface Booking {
  id: string;
  ownerName: string;
  phone?: string | undefined;
  petName: string;
  serviceType: ServiceType;
  weightRange: WeightRange;
  bookingDateTime: string;
  vaccineDate?: string | undefined;
  outsideGroomed: boolean;
  emotionStable: boolean;
  notes?: string | undefined;
  status: BookingStatus;
  currentPhase: string;
  currentStep: number;
  /** 飞书存咗嘅进度 0-100（员工 PUT 时写入） */
  progress?: number | null | undefined;
  serviceStartedAt?: string | undefined;
  isPaused?: boolean | undefined;
  wechatNoticeSent: boolean;
  displayInServiceList: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookingRequest {
  ownerName: string;
  phone?: string;
  petName: string;
  serviceType: ServiceType;
  weightRange: string;
  bookingDate: string;
  bookingTime: string;
  vaccineDate?: string;
  outsideGroomed: string;
  emotionStable: string;
  notes?: string;
}
