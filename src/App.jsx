import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';

import Home from './pages/Home.jsx';
import EventResults from './pages/events/EventResults.jsx';
import RoomDetails from './pages/events/RoomDetails.jsx';
import Reservation from './pages/events/Reservation.jsx';
import Checkout from './pages/Checkout.jsx';
import Success from './pages/Success.jsx';
import EquipmentCatalog from './pages/equipment/EquipmentCatalog.jsx';
import RentalBooking from './pages/equipment/RentalBooking.jsx';
import CateringMenus from './pages/catering/CateringMenus.jsx';
import CateringQuote from './pages/catering/CateringQuote.jsx';
import ClassesCatalog from './pages/classes/ClassesCatalog.jsx';
import ClassRegistration from './pages/classes/ClassRegistration.jsx';
import HomeCareRequest from './pages/care/HomeCareRequest.jsx';
import RideRequest from './pages/care/RideRequest.jsx';
import CareRideBundle from './pages/care/CareRideBundle.jsx';
import EventPackageBuilder from './pages/events/EventPackageBuilder.jsx';
import Donate from './pages/donate/Donate.jsx';
import DonationReceipt from './pages/donate/DonationReceipt.jsx';
import ManageGift from './pages/donate/ManageGift.jsx';
import GiftSettings from './pages/donate/GiftSettings.jsx';
import VolunteerSignUp from './pages/volunteer/VolunteerSignUp.jsx';
import VolunteerSchedule from './pages/volunteer/VolunteerSchedule.jsx';
import LogHours from './pages/volunteer/LogHours.jsx';
import SignIn from './pages/account/SignIn.jsx';
import CreateAccount from './pages/account/CreateAccount.jsx';
import MyBookings from './pages/account/MyBookings.jsx';
import Profile from './pages/account/Profile.jsx';
import Support from './pages/Support.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import Coordination from './pages/admin/Coordination.jsx';
import NotFound from './pages/NotFound.jsx';

/**
 * One route per Figma frame. Repeated frames share one template:
 *   /classes/:slug    -> the nine "4.2 Class Registration: ..." frames
 *   /checkout/:id     -> "10.2 Checkout and Payment" and every "10.2 Checkout: ..." frame
 *   /success/:id      -> every confirmation / "... Successful" / "... Submitted" frame
 * Overlays use ?overlay=notifications | language | modify | waitlist on any page.
 */
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* / shows the saved language (English to start); /es always shows Spanish. */}
        <Route path="/" element={<Home />} /> {/* 00 Home */}
        <Route path="/es" element={<Home />} /> {/* 00 Inicio (Español) */}

        <Route path="/events" element={<EventResults />} /> {/* 1.1 Event Space Results */}
        <Route path="/events/:roomId" element={<RoomDetails />} /> {/* 1.1.3 Room Details */}
        <Route path="/events/:roomId/reserve" element={<Reservation />} /> {/* 1.2.1 Reservation Form */}
        <Route path="/checkout/:orderId" element={<Checkout />} /> {/* 10.2 Checkout (all) */}
        <Route path="/success/:id" element={<Success />} /> {/* 1.2.2 Confirmation and all success frames */}

        <Route path="/equipment" element={<EquipmentCatalog />} /> {/* 2.1 Equipment Catalog */}
        <Route path="/equipment/booking" element={<RentalBooking />} /> {/* 2.2 Rental Booking */}
        <Route path="/catering" element={<CateringMenus />} /> {/* 3.1 Catering Menus */}
        <Route path="/catering/quote" element={<CateringQuote />} /> {/* 3.2 Catering Order and Quote */}
        <Route path="/classes" element={<ClassesCatalog />} /> {/* 4.1 Classes Catalog */}
        <Route path="/classes/:slug" element={<ClassRegistration />} /> {/* 4.2 Class Registration (all) */}
        <Route path="/home-care" element={<HomeCareRequest />} /> {/* 5.1 Home Care Request */}
        <Route path="/rides" element={<RideRequest />} /> {/* 6.1 Ride Request */}
        <Route path="/donate" element={<Donate />} /> {/* 7.1 Donate */}
        <Route path="/donate/receipt" element={<DonationReceipt />} /> {/* 7.2 Donation Receipt */}
        <Route path="/donate/manage" element={<ManageGift />} /> {/* 7.1.1 Manage Monthly Gift */}
        <Route path="/donate/gift-settings" element={<GiftSettings />} /> {/* 7.3 Manage Monthly Gift */}
        <Route path="/volunteer" element={<VolunteerSignUp />} /> {/* 8.1 Volunteer Sign Up */}
        <Route path="/volunteer/schedule" element={<VolunteerSchedule />} /> {/* 8.2 Volunteer Schedule */}
        <Route path="/volunteer/log-hours" element={<LogHours />} /> {/* 8.2.2 Log Hours */}
        <Route path="/bundles/event-package" element={<EventPackageBuilder />} /> {/* 9.1 Event Package Builder */}
        <Route path="/bundles/care-and-ride" element={<CareRideBundle />} /> {/* 9.2 Care and Ride Bundle */}
        <Route path="/sign-in" element={<SignIn />} /> {/* 10.1 Sign In */}
        <Route path="/sign-in/create-account" element={<CreateAccount />} /> {/* 10.1.1 Create Account */}
        <Route path="/my-bookings" element={<MyBookings />} /> {/* 10.3 My Bookings */}
        <Route path="/my-bookings/profile" element={<Profile />} /> {/* 10.1.3 User Profile */}
        <Route path="/support" element={<Support />} /> {/* 10.5 Support and Contact */}
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} /> {/* 10.6 Admin Dashboard */}
        <Route path="coordination" element={<Coordination />} /> {/* 5.2 and 6.2 Care and Ride Coordination */}
      </Route>
    </Routes>
  );
}
