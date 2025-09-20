import React from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { GlobalStyles } from './styles/GlobalStyles';
import AppRouter from './components/common/AppRouter';
import SimpleAccessibilityEnhancer from './components/common/SimpleAccessibilityEnhancer';
import './styles/accessibility.css';

const App: React.FC = () => {
  return (
    <>
      <GlobalStyles />
      <AuthProvider>
        <SimpleAccessibilityEnhancer>
          <AppRouter />
        </SimpleAccessibilityEnhancer>
      </AuthProvider>
    </>
  );
};

export default App;
