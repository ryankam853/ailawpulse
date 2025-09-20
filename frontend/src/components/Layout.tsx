import { TeamOutlined } from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';

const Layout: React.FC = () => {
  const { user } = useAuth();
  
  const menuItems = [
    {
      key: 'users',
      icon: <TeamOutlined />,
      label: '用戶管理',
      path: '/users',
      show: user?.role === 'ADMIN',
    },
  ];

  return (
    <div>
      {/* Layout content will be implemented here */}
    </div>
  );
};

export default Layout; 