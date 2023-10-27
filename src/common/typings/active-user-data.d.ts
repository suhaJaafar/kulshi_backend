declare interface ActiveUserData {
  sub: string;
  roles: Array<import("@app/enums").UserRole>;
}
