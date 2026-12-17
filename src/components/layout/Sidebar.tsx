import { useState, useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, Modal, Avatar, Text, Group, Stack, Divider } from '@mantine/core';
import { useAuth } from '../../context/AuthContext';
import { IconHome, IconUsers, IconMenu2, IconPower, IconUser, IconMail, IconId } from '@tabler/icons-react';
import logo from '../../assets/Kloudspot_Horizontal-Black 1.png';
import sidebarLogo from '../../assets/sidebarBg.png';
import '../../styles/Sidebar.css';

function decodeToken(token: string | null): Record<string, unknown> | null {
  if (!token) return null;
  try {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

export default function Sidebar() {
  const { token, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const user = useMemo(() => {
    const decoded = decodeToken(token);
    if (!decoded) return null;
    return {
      name: (decoded.name ?? decoded.username ?? decoded.sub ?? 'User') as string,
      email: (decoded.email ?? decoded.mail ?? '') as string,
      role: (decoded.role ?? decoded.roles ?? '') as string,
      id: (decoded.sub ?? decoded.id ?? decoded.userId ?? '') as string,
    };
  }, [token]);

  const initials = user?.name
    ? user.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <aside className="sidebar" style={{ background: `url(${sidebarLogo}) center / cover no-repeat #1a2e35` }}>
      <div className="sidebar-brand">
        <img src={logo} alt="Kloudspot" className="sidebar-logo" />
        <Menu opened={menuOpen} onChange={setMenuOpen} shadow="md" width={180} position="bottom-start" offset={4}>
          <Menu.Target>
            <button className="menu-btn" aria-label="Toggle menu">
              <IconMenu2 size={20} />
            </button>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Item leftSection={<IconUser size={16} />} onClick={() => setProfileOpen(true)}>
              Profile
            </Menu.Item>
            <Menu.Divider />
            <Menu.Item leftSection={<IconPower size={16} />} color="red" onClick={logout}>
              Logout
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/overview" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <IconHome size={18} />
          Overview
        </NavLink>
        <NavLink to="/crowd-entries" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <IconUsers size={18} />
          Crowd Entries
        </NavLink>
      </nav>

      <button className="nav-item logout-btn" onClick={logout}>
        <IconPower size={18} />
        Logout
      </button>

      {/* Profile Modal */}
      <Modal
        opened={profileOpen}
        onClose={() => setProfileOpen(false)}
        title={<Text fw={600} size="lg">User Profile</Text>}
        centered
        radius="md"
        size="sm"
      >
        <Stack align="center" gap="md" py="md">
          <Avatar size={72} radius="xl" color="teal" styles={{ root: { fontSize: 28 } }}>
            {initials}
          </Avatar>
          <Text fw={600} size="lg">{user?.name || 'User'}</Text>
        </Stack>

        <Divider my="sm" />

        <Stack gap="sm" px="xs">
          {user?.email && (
            <Group gap="sm">
              <IconMail size={18} color="#6b7280" />
              <div>
                <Text size="xs" c="dimmed">Email</Text>
                <Text size="sm" fw={500}>{user.email}</Text>
              </div>
            </Group>
          )}
          {user?.role && (
            <Group gap="sm">
              <IconUser size={18} color="#6b7280" />
              <div>
                <Text size="xs" c="dimmed">Role</Text>
                <Text size="sm" fw={500} tt="capitalize">{String(user.role)}</Text>
              </div>
            </Group>
          )}
          {user?.id && (
            <Group gap="sm">
              <IconId size={18} color="#6b7280" />
              <div>
                <Text size="xs" c="dimmed">User ID</Text>
                <Text size="sm" fw={500} style={{ wordBreak: 'break-all' }}>{user.id}</Text>
              </div>
            </Group>
          )}
        </Stack>
      </Modal>
    </aside>
  );
}
