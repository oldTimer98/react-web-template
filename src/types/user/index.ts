export interface UserInfo {
  userId: number
  userName: string
  nickName: string
  avatar: string
  email: string
  phonenumber: string
  sex: string
  dept: DeptInfo
}

export interface DeptInfo {
  deptId: number
  deptName: string
}

export interface LoginParams {
  username: string
  password: string
  code: string
  uuid: string
}

export interface LoginResult {
  token: string
}

export interface UserInfoResult {
  user: UserInfo
  roles: string[]
  permissions: string[]
  isDefaultModifyPwd: boolean
  isPasswordExpired: boolean
}

export interface CaptchaResult {
  captchaEnabled: boolean
  img: string
  uuid: string
}
