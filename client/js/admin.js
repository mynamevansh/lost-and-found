const API_BASE = 'https://lost-and-found-9cwe.onrender.com/api';
const token = localStorage.getItem('userToken');
const userEmail = localStorage.getItem('userEmail');

let currentFilter = 'all';
let allLostItems = [];
let allFoundItems = [];

async function checkAdminAccess() {
  const loadingScreen = document.getElementById('loading-screen');
  const dashboard = document.getElementById('dashboard');

  if (!token) {
    console.log('❌ No token found, redirecting to login');
    window.location.href = 'index.html';
    return false;
  }

  try {
    const response = await fetch(`${API_BASE}/users/profile`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Authentication failed');
    }

    const data = await response.json();
    const user = data.data;

    if (!user || user.role !== 'admin') {
      console.log('❌ User is not admin, redirecting to main page');
      alert('Access Denied: Admin privileges required');
      window.location.href = 'main.html';
      return false;
    }

    console.log('✅ Admin access granted for:', user.email);
    loadingScreen.style.display = 'none';
    dashboard.style.display = 'flex';
    return true;
  } catch (error) {
    console.error('❌ Admin access check failed:', error);
    alert('Authentication failed. Please login again.');
    localStorage.removeItem('userToken');
    localStorage.removeItem('userEmail');
    window.location.href = 'index.html';
    return false;
  }
}

async function fetchDashboardStats() {
  try {
    const response = await fetch(`${API_BASE}/admin/stats`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch stats');
    }

    const result = await response.json();
    const data = result.data;

    document.getElementById('totalUsers').textContent = data.users.total || 0;
    document.getElementById('newUsersMonth').textContent = `${data.users.newThisMonth || 0} new this month`;
    document.getElementById('adminCount').textContent = data.users.admins || 0;
    document.getElementById('regularUsers').textContent = data.users.regular || 0;

    document.getElementById('lostItems').textContent = data.items.lost.total || 0;
    document.getElementById('lostItemsMonth').textContent = `${data.items.lost.thisMonth || 0} this month`;

    document.getElementById('foundItems').textContent = data.items.found.total || 0;
    document.getElementById('foundItemsMonth').textContent = `${data.items.found.thisMonth || 0} this month`;

    document.getElementById('totalItems').textContent = data.items.totalItems || 0;

    displayRecentActivity(data);
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    alert('Failed to load dashboard statistics');
  }
}

function displayRecentActivity(data) {
  const activityList = document.getElementById('recentActivity');
  const recentUsers = data.users.recent || [];
  const recentLost = data.items.lost.recent || [];
  const recentFound = data.items.found.recent || [];

  let html = '';
  
  if (recentUsers.length > 0) {
    html += `<div class="activity-item"><strong>Recent Users:</strong></div>`;
    recentUsers.slice(0, 3).forEach(user => {
      const date = new Date(user.createdAt).toLocaleDateString();
      html += `<div class="activity-item">👤 ${user.name} (${user.email}) - ${date}</div>`;
    });
  }

  if (recentLost.length > 0 || recentFound.length > 0) {
    html += `<div class="activity-item"><strong>Recent Items:</strong></div>`;
    [...recentLost.slice(0, 2), ...recentFound.slice(0, 2)].forEach(item => {
      const date = new Date(item.createdAt).toLocaleDateString();
      const type = item.imageUrl && item.imageUrl.includes('/lost/') ? '🔍 Lost' : '✅ Found';
      html += `<div class="activity-item">${type}: ${item.itemName} - ${date}</div>`;
    });
  }

  if (html === '') {
    html = '<p>No recent activity</p>';
  }

  activityList.innerHTML = html;
}

async function fetchUsers() {
  try {
    const response = await fetch(`${API_BASE}/admin/users`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch users');
    }

    const result = await response.json();
    const users = result.data || [];
    const tbody = document.querySelector('#usersTable tbody');

    if (users.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5">No users found</td></tr>';
      return;
    }

    tbody.innerHTML = users.map(user => {
      const joinDate = new Date(user.createdAt).toLocaleDateString();
      const roleClass = user.role === 'admin' ? 'role-admin' : 'role-user';
      const canDelete = user.email !== userEmail;
      
      return `
        <tr>
          <td>${user.name}</td>
          <td>${user.email}</td>
          <td><span class="${roleClass}">${user.role}</span></td>
          <td>${joinDate}</td>
          <td>
            ${canDelete ? 
              `<button class="delete-btn" onclick="deleteUser('${user._id}', '${user.name}')">Delete</button>` : 
              '<span class="self-badge">You</span>'
            }
          </td>
        </tr>
      `;
    }).join('');
  } catch (error) {
    console.error('Error fetching users:', error);
    alert('Failed to load users');
  }
}

async function fetchItems() {
  try {
    const response = await fetch(`${API_BASE}/admin/items`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch items');
    }

    const result = await response.json();
    allLostItems = result.data.lostItems.items || [];
    allFoundItems = result.data.foundItems.items || [];

    renderItems();
  } catch (error) {
    console.error('Error fetching items:', error);
    alert('Failed to load items');
  }
}

function renderItems() {
  const tbody = document.querySelector('#itemsTable tbody');
  let items = [];

  if (currentFilter === 'all') {
    items = [
      ...allLostItems.map(i => ({ ...i, type: 'lost' })),
      ...allFoundItems.map(i => ({ ...i, type: 'found' }))
    ];
  } else if (currentFilter === 'lost') {
    items = allLostItems.map(i => ({ ...i, type: 'lost' }));
  } else if (currentFilter === 'found') {
    items = allFoundItems.map(i => ({ ...i, type: 'found' }));
  }

  if (items.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6">No items found</td></tr>';
    return;
  }

  tbody.innerHTML = items.map(item => {
    const date = new Date(item.createdAt).toLocaleDateString();
    const typeClass = item.type === 'lost' ? 'type-lost' : 'type-found';
    const typeText = item.type === 'lost' ? '🔍 Lost' : '✅ Found';

    return `
      <tr>
        <td>${item.itemName}</td>
        <td><span class="${typeClass}">${typeText}</span></td>
        <td>${item.name}</td>
        <td>${item.location}</td>
        <td>${date}</td>
        <td>
          <button class="delete-btn" onclick="deleteItem('${item.type}', '${item._id}', '${item.itemName}')">Delete</button>
        </td>
      </tr>
    `;
  }).join('');
}

async function deleteUser(userId, userName) {
  if (!confirm(`Are you sure you want to delete user "${userName}"? This will also delete all their items.`)) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/admin/users/${userId}`, {
      method: 'DELETE',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to delete user');
    }

    alert('User deleted successfully');
    fetchUsers();
    fetchDashboardStats();
  } catch (error) {
    console.error('Error deleting user:', error);
    alert('Failed to delete user: ' + error.message);
  }
}

async function deleteItem(type, itemId, itemName) {
  if (!confirm(`Are you sure you want to delete "${itemName}"?`)) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/admin/items/${type}/${itemId}`, {
      method: 'DELETE',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to delete item');
    }

    alert('Item deleted successfully');
    fetchItems();
    fetchDashboardStats();
  } catch (error) {
    console.error('Error deleting item:', error);
    alert('Failed to delete item: ' + error.message);
  }
}

function switchTab(tab) {
  document.querySelectorAll('section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.sidebar li').forEach(li => li.classList.remove('active'));

  const section = document.getElementById(`${tab}Section`);
  const tabElement = document.getElementById(`${tab}Tab`);

  if (section) section.classList.add('active');
  if (tabElement) tabElement.classList.add('active');

  if (tab === 'overview') fetchDashboardStats();
  if (tab === 'users') fetchUsers();
  if (tab === 'items') fetchItems();
}

document.addEventListener('DOMContentLoaded', async () => {
  const isAdmin = await checkAdminAccess();
  
  if (isAdmin) {
    fetchDashboardStats();

    document.getElementById('overviewTab').addEventListener('click', () => switchTab('overview'));
    document.getElementById('usersTab').addEventListener('click', () => switchTab('users'));
    document.getElementById('itemsTab').addEventListener('click', () => switchTab('items'));
    
    document.getElementById('logoutBtn').addEventListener('click', () => {
      if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('userToken');
        localStorage.removeItem('userEmail');
        window.location.href = 'index.html';
      }
    });

    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderItems();
      });
    });
  }
});

