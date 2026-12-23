export interface CurrentUser {
  id: number;
  email: string;
  createdDate: string;
  tenant: { id: number; name: string; slug: string };
}
