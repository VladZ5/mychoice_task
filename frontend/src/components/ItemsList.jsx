import { useState, useEffect } from 'react';
import { getItems } from '../api';

function ItemsList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [orderBy, setOrderBy] = useState('-aggregate_score');

  useEffect(() => {
    fetchItems();
  }, [searchTerm, selectedGroup, orderBy]);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (selectedGroup) params.group = selectedGroup;
      if (orderBy) params.ordering = orderBy;

      const response = await getItems(params);
      setItems(response.data);
    } catch (error) {
      console.error('Error fetching items:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="items-list">
      <h2>People in Your Collection</h2>
      
      <div className="filters">
        <input
          type="text"
          placeholder="Search by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        
        <select value={selectedGroup} onChange={(e) => setSelectedGroup(e.target.value)}>
          <option value="">All Roles</option>
          <option value="Director">Director</option>
          <option value="Writer">Writer</option>
          <option value="Cinematographer">Cinematographer</option>
          <option value="Cast">Cast</option>
        </select>
        
        <select value={orderBy} onChange={(e) => setOrderBy(e.target.value)}>
          <option value="-aggregate_score">Highest Score First</option>
          <option value="aggregate_score">Lowest Score First</option>
          <option value="name">Name A-Z</option>
          <option value="-name">Name Z-A</option>
          <option value="-created_at">Recently Added</option>
        </select>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : items.length === 0 ? (
        <p>No people found. Add some movies to get started!</p>
      ) : (
        <div className="items-grid">
          {items.map((item) => (
            <div key={item.id} className="item-card">
              <h3>{item.name}</h3>
              <p className="role">{item.group}</p>
              <p className="score">⭐ {item.aggregate_score}/5.00</p>
              <p className="date">
                Added: {new Date(item.created_at).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ItemsList;