import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DataProvider } from './context/DataContext';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Donations } from './components/Donations';
import { FoodBilling } from './components/FoodBilling';
import { BudgetBilling } from './components/BudgetBilling';
import { Reports } from './components/Reports';

function App() {
  return (
    <DataProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="donations" element={<Donations />} />
            <Route path="food-billing" element={<FoodBilling />} />
            <Route path="budget-billing" element={<BudgetBilling />} />
            <Route path="reports" element={<Reports />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </DataProvider>
  );
}

export default App;
