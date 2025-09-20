import React from 'react';
import styled from 'styled-components';
import { theme } from '../../styles/theme';

const LayoutContainer = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
`;

const Header = styled.header`
  background: ${theme.effects.metalGradient};
  padding: ${theme.spacing.md};
  box-shadow: ${theme.shadows.metal};
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
`;

const Nav = styled.nav`
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
`;

const Logo = styled.div`
  font-family: ${theme.typography.fontFamily.secondary};
  font-size: ${theme.typography.fontSize.xl};
  font-weight: ${theme.typography.fontWeight.bold};
  color: ${theme.colors.text.light};
  text-shadow: 0 2px 4px rgba(0,0,0,0.2);
`;

const NavLinks = styled.div`
  display: flex;
  gap: ${theme.spacing.md};
`;

const NavLink = styled.a`
  color: ${theme.colors.text.light};
  text-decoration: none;
  padding: ${theme.spacing.sm} ${theme.spacing.md};
  border-radius: ${theme.borderRadius.small};
  transition: ${theme.transitions.fast};

  &:hover {
    background: ${theme.colors.metal.medium};
  }
`;

const Main = styled.main`
  flex: 1;
  margin-top: 80px;
  padding: ${theme.spacing.lg};
  max-width: 1200px;
  width: 100%;
  margin-left: auto;
  margin-right: auto;
`;

const Footer = styled.footer`
  background: ${theme.effects.metalGradient};
  padding: ${theme.spacing.lg};
  color: ${theme.colors.text.light};
  text-align: center;
  box-shadow: ${theme.shadows.metal};
`;

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <LayoutContainer>
      <Header>
        <Nav>
          <Logo>律師事務所管理系統</Logo>
          <NavLinks>
            <NavLink href="/dashboard">儀表板</NavLink>
            <NavLink href="/cases">案件管理</NavLink>
            <NavLink href="/clients">客戶管理</NavLink>
            <NavLink href="/business-cards">卡片簿</NavLink>
            <NavLink href="/vendors">供應商管理</NavLink>
            <NavLink href="/fixed-expenses">固定開銷</NavLink>
            <NavLink href="/equipment-purchases">設備採購</NavLink>
            <NavLink href="/rooms">會議室管理</NavLink>
            <NavLink href="/room-bookings">會議室預約</NavLink>
            <NavLink href="/leave-requests">請假申請</NavLink>
            <NavLink href="/leave-approval">請假審批</NavLink>
            <NavLink href="/leave-exemptions">免審批管理</NavLink>
            <NavLink href="/tasks">任務管理</NavLink>
            <NavLink href="/documents">文件管理</NavLink>
          </NavLinks>
        </Nav>
      </Header>
      <Main>{children}</Main>
      <Footer>
        © {new Date().getFullYear()} 律師事務所管理系統. All rights reserved.
      </Footer>
    </LayoutContainer>
  );
}; 