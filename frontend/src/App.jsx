
import Signup from './components/Signup'
import { Route, Routes } from 'react-router-dom'
import Login from './components/Login'
import UserHome from './UserPages/UserHome/UserHome'
import UserDashboard from './UserPages/UserDashboard'
import UserLayout from '../layouts/UserLayout'
import UserKyc from './components/UserKyc'
import IcoList from './components/ico/IcoList'
import CreateToken from './AdminPages/CreateToken'
import AdminLogin from './admin/AdminLogin'
import AdminDashboard from './admin/AdminDashboard'
import IcoDetails from './components/ico/IcoDetails'
import UserProfile from './UserPages/UserProfile'
// import UserWalletUpload from './UserPages/UserWalletUpload'
import AdminKyc from './admin/AdminKyc'
import KycDetails from './admin/KycDetails'
import UserDetails from './admin/UserDetails'
import TokenAnalystics from './admin/TokenAnalystics'
import UserOrders from './UserPages/UserOrders'
import UserTokenWallet from './UserPages/UserTokenWallet'
import TokenAnalysticsDetails from './admin/TokenAnalysticsDetails'
import Test from './components/test'
import AdminWallet from './admin/AdminWallet'
import AdminUserWallet from './admin/AdminUserWallet'
import UserSupport from './UserPages/UserSupport'
import CreateTicket from './UserPages/CreateTicket'
import AdminSupport from './admin/AdminSupport'
import TicketChat from './UserPages/TicketChat'
import AdminSupportChat from './admin/AdminSupportChat'
import ProductedRoute from '../layouts/ProductedRoute'
import UserHistory from './UserPages/UserHistory'
import Enable2FA from './UserPages/Enable2FA'
import Verify2FA from './UserPages/Verify2FA'
import Deposit from './UserPages/UserAccount/Deposit'
import AdminAsset from './admin/AdminAsset'
import Wallet from './UserPages/UserAccount/UserWallet'
import UserWallet from './UserPages/UserAccount/UserWallet'
import Withdraw from './UserPages/UserAccount/Withdraw'
import AdminUserDetails from './admin/AdminUserDetails'
import AntiPhisingCode from './UserPages/AntiPhisingCode'
import ReferralPage from './UserPages/ReferralPage'
import AdminSetting from './admin/AdminSetting'
import AdminContent from './admin/AdminContent/AdminContent'
import UserSettings from './UserPages/UserSettings'
import UpComingToken from './components/ico/UpComingToken'
import EndedToken from './components/ico/EndedToken'
import RecoveryKeys from './UserPages/RecoveryKey'
import AdminBankSettings from './admin/AdminBankSettings'
import AdminBank from './admin/AdminBank'
import AdminBankUpdate from './admin/AdminBankUpdate'
import InternalTransfer from './UserPages/InternalTransfer'
import DepositHistory from './admin/token-history/DepositHistory'
import WithdrawHistory from './admin/token-history/WithdrawHistory'
import PurchasedTokenHistory from './admin/token-history/PurchasedTokenHistory'
import InternalTransferHistory from './admin/token-history/InternalTransferHistory'
import UserKycDetails from './components/UserKycDetails'
import ICOLandingPage from './UserPages/UserHome/ICOLandingPage'

function App() {
  return (
    <Routes>
          <Route path="/login" element={<Login/>}/>
          <Route path='/signup' element={<Signup/>}/>
          <Route path='/verify-2fa' element={<Verify2FA/>}/>
          <Route path='/admin/login' element={<AdminLogin/>}/>
          <Route path='/admin/dashboard' element={<AdminDashboard/>}/>
          <Route path='/admin/token' element={<CreateToken/>}/>
          <Route path="/admin/kyc" element={<AdminKyc/>}/>
          <Route path='/admin/users' element={<UserDetails/>}/>
          <Route path='/admin/user/:userId' element={<AdminUserDetails/>}/>
          <Route path='/kyc-details/:kycId' element={<KycDetails/>}/>
          <Route path='/admin/token-analystic' element={<TokenAnalystics/>}/>
          {/* <Route path='/admin/wallet' element={<AdminWallet/>} /> */}
          <Route path='/admin/wallet/:userId' element={<AdminWallet/>} />
          <Route path='/token-analystic/:id' element={<TokenAnalysticsDetails/>}/>
          <Route path='/admin/support' element={<AdminSupport/>}/>
          <Route path='/admin/support/:ticketId' element={<AdminSupportChat/>}/>
          <Route path="/admin/asset" element={<AdminAsset/>}/>
          <Route path="/admin/settings" element={<AdminSetting/>}/>
          <Route path='/admin/Content' element={<AdminContent/>}/>
          <Route path='/admin/bank-settings' element={<AdminBankSettings/>}/>
          <Route path="/admin/bank" element={<AdminBank/>}/>
          <Route path='/admin/bank-settings/:bankId' element={<AdminBankUpdate/>}/>
          <Route path='/admin/token-history/deposit' element={<DepositHistory/>}/>
          <Route path='/admin/token-history/withdraw' element={<WithdrawHistory/>}/>
          <Route path='/admin/token-history/purchased' element={<PurchasedTokenHistory/>}/>
          <Route path='/admin/token-history/internal-transfer' element={<InternalTransferHistory/>}/>
        <Route path='/ico-landing-page' element={<ICOLandingPage/>}/>

      <Route element={<UserLayout/>}>
        <Route path='/' element={<UserHome/>}/>
        <Route element={<ProductedRoute/>}>
              <Route path='/user/dashboard' element={<UserDashboard/>}/>
              <Route path='/user/kyc' element={<UserKyc/>}/>
              <Route path='/user/tokens/live' element={<IcoList/>}/>
              <Route path='/user/tokens/upcoming' element={<UpComingToken/>}/>
              <Route path='/user/tokens/ended' element={<EndedToken/>}/>
              <Route path='/user/profile' element={<UserProfile/>}/>
              <Route path='/admin/create' element={<CreateToken/>}/>
              <Route path='/ico/:id' element={<IcoDetails/>}/>
              {/* <Route path='/user/wallet' element={<UserWalletUpload/>}/> */}
              <Route path='/user/Orders-Claims' element={<UserOrders/>}/>
              <Route path='/user/User-Token-Wallet' element={<UserTokenWallet/>}/>
              <Route path='/user/support' element={<UserSupport/>}/>
              <Route path='/user/support/ticket' element={<CreateTicket/>}/>
              <Route path='/user/support/:ticketId' element={<TicketChat/>}/>
              <Route path='/user/history' element={<UserHistory/>}/>
              <Route path='/user/2fa' element={<Enable2FA/>}/>
              <Route path='/user/wallet' element={<UserWallet/>}/>  
              <Route path='/user/deposit' element={<Deposit/>}/>
              <Route path='/user/withdraw' element={<Withdraw/>}/>
              <Route path='/user/antiphising' element={<AntiPhisingCode/>}/>
              <Route path='/user/setting' element={<UserSettings/>}/>
              <Route path='/referral' element={<ReferralPage/>}/>
              <Route path='/recoveryKey' element={<RecoveryKeys/>}/>
              <Route path='/internal-transfer' element={<InternalTransfer/>}/>
              <Route path='/userKyc' element={<UserKycDetails/>}/>
        </Route>
      </Route>
    </Routes>
  )
}

export default App
