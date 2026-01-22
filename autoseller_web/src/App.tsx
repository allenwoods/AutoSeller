import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/layout';
import {
  HomePage,
  CustomersPage,
  CustomerDetailPage,
  ConversationPreparePage,
  ConversationOngoingPage,
  ConversationAnalyzePage,
  ProductsPage,
  ProductDetailPage,
  StrategiesPage,
  StrategyDetailPage,
  MorePage,
  SettingsPage,
  CallHistoryPage,
  AnalyticsPage,
} from '@/pages';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Main tabs with layout */}
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/strategies" element={<StrategiesPage />} />
          <Route path="/more" element={<MorePage />} />
        </Route>

        {/* Detail pages without tab bar */}
        <Route path="/customers/:customerId" element={<CustomerDetailPage />} />
        <Route path="/products/:productId" element={<ProductDetailPage />} />
        <Route path="/strategies/:strategyId" element={<StrategyDetailPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/history" element={<CallHistoryPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />

        {/* Conversation flow (3 stages) */}
        <Route path="/conversation/prepare/:customerId" element={<ConversationPreparePage />} />
        <Route path="/conversation/ongoing/:conversationId" element={<ConversationOngoingPage />} />
        <Route path="/conversation/analyze/:conversationId" element={<ConversationAnalyzePage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
