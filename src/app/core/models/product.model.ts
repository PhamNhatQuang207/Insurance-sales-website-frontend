export interface Product {
  id: number;
  title?: string;
  slug?: string;
  description?: string;
  content?: string;
  picture?: string;
  sort_Order?: number;
  created_At?: Date;
  created_By?: string;
  updated_At?: Date;
  updated_By?: string;
  status?: number;
  p_Id?: number;
  keywords?: string;
  focus?: number;
  old_Price?: number;
  price?: number;
  code?: string;
  related?: string;
  g_Id?: number;
  type?: number;
  short_Title?: string;
  quyen_Loi?: string;
  bieu_Phi?: string;
  boi_Thuong?: string;
  preorder?: number;
  pay_Later?: number;
  renewed_Status?: number;
  quytac_Bieumau?: string;
  agency_Only?: number;
  content_App?: string;
  dieukhoan_Thanhtoan?: string;
  status_App?: number;
  is_Deleted?: boolean;
  quyen_Loi_App?: string;
  bieu_Phi_App?: string;
  boi_Thuong_App?: string;
  quytac_Bieumau_App?: string;
  dieukhoan_Thanhtoan_App?: string;
  doi_Tuong?: string;
  pham_Vi?: string;
  thoi_Gian_Cho?: string;
  doi_Tuong_App?: string;
  pham_Vi_App?: string;
  thoi_Gian_Cho_App?: string;
  g_Name?: string;
  picture_App?: string;
  icon?: string;
  icon_App?: string;
  target?: number;
}

export interface ProductSlug {
  id: number;
  title: string;
  slug: string;
}
