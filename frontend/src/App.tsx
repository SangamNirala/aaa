import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';
import { getUserId } from './utils/idGenerator';
import { useUserStore } from './stores/userStore';
import ChatPage from './pages/ChatPage';
import './index.css';

const queryClient = new QueryClient();

function App() {
  const setUserId = useUserStore((state) => state.setUserId);

  useEffect(() => {
    const userId = getUserId();
    setUserId(userId);
  }, [setUserId]);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="h-screen flex flex-col">
        <ChatPage />
      </div>
      <Toaster position="top-right" />
    </QueryClientProvider>
  );
}

export default App;
