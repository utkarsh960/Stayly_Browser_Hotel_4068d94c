import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { PrefsProvider, usePrefs } from '@/context/PrefsContext';
import { UIProvider } from '@/context/UIContext';
import { BookingProvider } from '@/context/BookingContext';
import Layout from '@/components/layout/Layout';
import ScrollToTop from '@/components/ScrollToTop';
import HomePage from '@/pages/HomePage';
import SearchResultsPage from '@/pages/SearchResultsPage';
import HotelDetailPage from '@/pages/HotelDetailPage';
import CheckoutPage from '@/pages/CheckoutPage';
import BookingConfirmationPage from '@/pages/BookingConfirmationPage';
import MyBookingsPage from '@/pages/MyBookingsPage';
import SavedPage from '@/pages/SavedPage';
import ComparePage from '@/pages/ComparePage';
import AuthPage from '@/pages/AuthPage';
import NotFoundPage from '@/pages/NotFoundPage';

function ThemedToaster() {
  const { resolvedDark } = usePrefs();
  return <Toaster position="top-center" richColors closeButton theme={resolvedDark ? 'dark' : 'light'} offset={80} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <PrefsProvider>
        <UIProvider>
          <BookingProvider>
            <ScrollToTop />
            <Layout>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/search" element={<SearchResultsPage />} />
                <Route path="/hotels/:hotelId" element={<HotelDetailPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/confirmation/:bookingId" element={<BookingConfirmationPage />} />
                <Route path="/bookings" element={<MyBookingsPage />} />
                <Route path="/saved" element={<SavedPage />} />
                <Route path="/compare" element={<ComparePage />} />
                <Route path="/login" element={<AuthPage mode="login" />} />
                <Route path="/register" element={<AuthPage mode="register" />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Layout>
            <ThemedToaster />
          </BookingProvider>
        </UIProvider>
      </PrefsProvider>
    </BrowserRouter>
  );
}
