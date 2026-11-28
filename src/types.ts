export type UserRole = "ADMIN" | "TECHNICIAN" | "AUDITOR";
export type PalletStatus = "IN_STOCK" | "UNLOADED";

export interface AuthUser {
  id: number;
  username: string;
  role: UserRole;
}

export interface PalletSummary {
  id: number;
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: number;
  status: PalletStatus;
}

export interface PalletRecord extends PalletSummary {
  current_location_code: string | null;
  created_at: string;
  loaded_at: string | null;
  unloaded_at: string | null;
}

export interface StockMovement {
  id: number;
  movement_type: "LOAD" | "UNLOAD";
  from_location: string;
  to_location: string;
  actor_username: string;
  occurred_at: string;
}

export interface PalletDetail extends PalletRecord {
  movements: StockMovement[];
}

export interface PalletOperationResult {
  id: number;
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: number;
  status: PalletStatus;
  current_location: string | null;
  loaded_at: string | null;
  unloaded_at: string | null;
}

export interface PalletOperationResponse {
  message: string;
  pallet: PalletOperationResult;
}

export interface WarehouseLocation {
  code: string;
  row: number;
  column: number;
  kind: "TRANSFER" | "STORAGE";
  state: "TRANSFER" | "OCCUPIED" | "FREE";
  is_occupied: boolean;
  pallet: PalletSummary | null;
}

export interface WarehouseMapResponse {
  capacity: number;
  occupied_count: number;
  free_count: number;
  occupancy_percentage: number;
  locations: WarehouseLocation[];
  generated_at: string;
}

export interface ShuttleStatus {
  identifier: string;
  status: "IDLE" | "BUSY" | "MAINTENANCE" | "OFFLINE";
  battery_percentage: number;
  updated_at: string;
}

export interface OccupancySnapshot {
  snapshot_date: string;
  occupied_count: number;
  free_count: number;
  source: "SYNTHETIC" | "LIVE";
  captured_at: string;
}

export interface ManagedUser {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  date_joined: string;
}

export type ManagedRole = "AUDITOR" | "TECHNICIAN";