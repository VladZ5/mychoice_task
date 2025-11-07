import { useState, useEffect } from 'react';
import { getItems, getItem, createItem, updateItem, deleteItem } from '../api';

function Requirements() {
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [mode, setMode] = useState('list'); // 'list', 'create', 'view', 'update'
  const [formData, setFormData] = useState({
    name: '',
    group: 'Director',
    aggregate_score: 0
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (mode === 'list') {
      fetchItems();
    }
  }, [mode]);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const response = await getItems();
      setItems(response.data);
    } catch (error) {
      console.error('Error fetching items:', error);
      setMessage('❌ Error loading items');
    } finally {
      setLoading(false);
    }
  };

  const handleViewItem = async (id) => {
    try {
      setLoading(true);
      setMessage('');
      const response = await getItem(id);
      setSelectedItem(response.data);
      setMode('view');
    } catch (error) {
      console.error('Error fetching item:', error);
      setMessage('❌ Error loading item details');
    } finally {
      setLoading(false);
    }
  };


  const normalize = (s) => s.trim().replace(/\s+/g, ' ').toLowerCase();

  const handleCreateItem = async (e) => {
	e.preventDefault();
	try {
		setLoading(true);
		setMessage('');

		const all = (await getItems()).data || [];
		const newNorm = normalize(formData.name);
		const duplicate = all.find(
			(i) => i.group === formData.group && normalize(i.name) === newNorm
		);
		if (duplicate) {
			setMessage('❌ An item with that name already exists in this group (case-insensitive).');
			return;
		}

		await createItem(formData);
		setMessage('✅ Item created successfully!');
		setFormData({ name: '', group: 'Director', aggregate_score: 0 });
		setTimeout(() => {
			setMode('list');
			setMessage('');
		}, 2000);
	} catch (error) {
		console.error('Error creating item:', error);
		if (error.response?.status === 400) {
			setMessage('❌ Item with this name already exists in this group');
		} else {
			setMessage('❌ Error creating item');
		}
	} finally {
		setLoading(false);
	}
  };

  const handleUpdateItem = async (e) => {
	e.preventDefault();
	try {
		setLoading(true);
		setMessage('');

		const all = (await getItems()).data || [];
		const newNorm = normalize(formData.name);
		const duplicate = all.find(
			(i) =>
				i.id !== selectedItem.id &&
				i.group === formData.group &&
				normalize(i.name) === newNorm
		);
		if (duplicate) {
			setMessage('❌ Another item with that name already exists in this group (case-insensitive).');
			return;
		}

		await updateItem(selectedItem.id, formData);
		setMessage('✅ Item updated successfully!');
		setTimeout(() => {
			setMode('list');
			setMessage('');
		}, 2000);
	} catch (error) {
		console.error('Error updating item:', error);
		setMessage('❌ Error updating item');
	} finally {
		setLoading(false);
	}
  };

  const handleDeleteItem = async (id) => {
	if (!window.confirm('Are you sure you want to delete this item?')) return;

	// Optimistically remove from UI and keep a backup to revert on error
	const backup = items;
	setItems((prev) => prev.filter((i) => i.id !== id));
	if (selectedItem?.id === id) {
		setSelectedItem(null);
		setMode('list');
	}
	try {
		setLoading(true);
		setMessage('');
		await deleteItem(id);
		setMessage('✅ Item deleted successfully!');
		setTimeout(() => setMessage(''), 2000);
	} catch (error) {
		console.error('Error deleting item:', error);
		// revert UI
		setItems(backup);
		setMessage('❌ Error deleting item');
	} finally {
		setLoading(false);
	}
  };


  const startUpdate = (item) => {
    setSelectedItem(item);
    setFormData({
      name: item.name,
      group: item.group,
      aggregate_score: item.aggregate_score
    });
    setMode('update');
  };

  return (
    <div className="requirements">
      <h2>Task Requirements</h2>
      <p className="description">
        This tab demonstrates all required API endpoints: GET /items/, POST /items/, 
        GET /items/&#123;id&#125;/, PATCH /items/&#123;id&#125;/
      </p>

      {message && <div className="message">{message}</div>}

      <div className="requirements-actions">
        <button onClick={() => setMode('list')} className={mode === 'list' ? 'active' : ''}>
          📋 List All Items (GET /items/)
        </button>
        <button onClick={() => setMode('create')} className={mode === 'create' ? 'active' : ''}>
          ➕ Create New Item (POST /items/)
        </button>
      </div>

      {/* LIST MODE */}
      {mode === 'list' && (
        <div className="items-table">
          <h3>All Items</h3>
          {loading ? (
            <p>Loading...</p>
          ) : items.length === 0 ? (
            <p>No items found.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Group</th>
                  <th>Score</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.name}</td>
                    <td>{item.group}</td>
                    <td>⭐ {item.aggregate_score}</td>
                    <td className="action-buttons">
                      <button onClick={() => handleViewItem(item.id)}>
                        👁️ View
                      </button>
                      <button onClick={() => startUpdate(item)}>
                        ✏️ Edit
                      </button>
                      <button onClick={() => handleDeleteItem(item.id)} className="delete">
                        🗑️ Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* VIEW SINGLE ITEM MODE */}
      {mode === 'view' && selectedItem && (
        <div className="item-detail">
          <h3>View Item Details (GET /items/{selectedItem.id}/)</h3>
          <div className="detail-card">
            <p><strong>ID:</strong> {selectedItem.id}</p>
            <p><strong>Name:</strong> {selectedItem.name}</p>
            <p><strong>Group:</strong> {selectedItem.group}</p>
            <p><strong>Aggregate Score:</strong> ⭐ {selectedItem.aggregate_score}/5.00</p>
            <p><strong>Created:</strong> {new Date(selectedItem.created_at).toLocaleString()}</p>
            <p><strong>Updated:</strong> {new Date(selectedItem.updated_at).toLocaleString()}</p>
          </div>
          <button onClick={() => setMode('list')}>← Back to List</button>
        </div>
      )}

      {/* CREATE MODE */}
      {mode === 'create' && (
        <div className="item-form">
          <h3>Create New Item (POST /items/)</h3>
          <form onSubmit={handleCreateItem}>
            <div className="form-group">
              <label>Name:</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Group:</label>
              <select
                value={formData.group}
                onChange={(e) => setFormData({ ...formData, group: e.target.value })}
              >
                <option value="Director">Director</option>
                <option value="Writer">Writer</option>
                <option value="Cinematographer">Cinematographer</option>
                <option value="Cast">Cast</option>
              </select>
            </div>
            <div className="form-group">
              <label>Aggregate Score:</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="5"
                value={formData.aggregate_score}
                onChange={(e) => setFormData({ ...formData, aggregate_score: e.target.value })}
              />
            </div>
            <div className="form-actions">
              <button type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Create Item'}
              </button>
              <button type="button" onClick={() => setMode('list')}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* UPDATE MODE */}
      {mode === 'update' && selectedItem && (
        <div className="item-form">
          <h3>Update Item (PATCH /items/{selectedItem.id}/)</h3>
          <form onSubmit={handleUpdateItem}>
            <div className="form-group">
              <label>Name:</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Group:</label>
              <select
                value={formData.group}
                onChange={(e) => setFormData({ ...formData, group: e.target.value })}
              >
                <option value="Director">Director</option>
                <option value="Writer">Writer</option>
                <option value="Cinematographer">Cinematographer</option>
                <option value="Cast">Cast</option>
              </select>
            </div>
            <div className="form-group">
              <label>Aggregate Score:</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="5"
                value={formData.aggregate_score}
                onChange={(e) => setFormData({ ...formData, aggregate_score: e.target.value })}
              />
            </div>
            <div className="form-actions">
              <button type="submit" disabled={loading}>
                {loading ? 'Updating...' : 'Update Item'}
              </button>
              <button type="button" onClick={() => setMode('list')}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default Requirements;