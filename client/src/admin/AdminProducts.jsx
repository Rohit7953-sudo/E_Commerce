import { useEffect, useState } from 'react';
import { Edit, Plus, Trash2 } from 'lucide-react';
import api, { getApiErrorMessage } from '../api/api';

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api.get('/products')
      .then((response) => {
        if (active) setProducts(response.data.products);
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError, 'Could not load products.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function startCreate() {
    setEditingProduct(null);
    setError('');
    setShowForm(true);
  }

  function startEdit(product) {
    setEditingProduct(product);
    setError('');
    setShowForm(true);
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');

    const formData = new FormData(event.currentTarget);
    const productData = {
      name: formData.get('name'),
      description: formData.get('description'),
      category: formData.get('category'),
      price: Number(formData.get('price')),
      stock: Number(formData.get('stock')),
      image: formData.get('image'),
    };

    try {
      if (editingProduct) {
        const response = await api.put(`/products/${editingProduct._id}`, productData);
        setProducts((current) => current.map((product) => (
          product._id === editingProduct._id ? response.data.product : product
        )));
      } else {
        const response = await api.post('/products', productData);
        setProducts((current) => [response.data.product, ...current]);
      }
      setShowForm(false);
      setEditingProduct(null);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not save this product.'));
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(productId) {
    setError('');
    try {
      await api.delete(`/products/${productId}`);
      setProducts((current) => current.filter((product) => product._id !== productId));
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not delete this product.'));
    }
  }

  return (
    <div className="admin-content">
      <div className="admin-page-heading">
        <div><span>CATALOG</span><h2>Product Management</h2></div>
        <button type="button" onClick={showForm ? () => setShowForm(false) : startCreate}>
          <Plus /> {showForm ? 'Close' : 'Add Product'}
        </button>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {showForm && (
        <form className="admin-form" onSubmit={submit} key={editingProduct ? editingProduct._id : 'new-product'}>
          <input name="name" required defaultValue={editingProduct ? editingProduct.name : ''} placeholder="Product name" />
          <input name="description" required defaultValue={editingProduct ? editingProduct.description : ''} placeholder="Description" />
          <select name="category" defaultValue={editingProduct ? editingProduct.category : 'Electronics'}>
            {!['Electronics', 'Fashion', 'Home'].includes(editingProduct && editingProduct.category) && editingProduct && (
              <option value={editingProduct.category}>{editingProduct.category}</option>
            )}
            <option>Electronics</option><option>Fashion</option><option>Home</option>
          </select>
          <input name="price" required type="number" min="0" step="0.01" defaultValue={editingProduct ? editingProduct.price : ''} placeholder="Price" />
          <input name="stock" required type="number" min="0" step="1" defaultValue={editingProduct ? editingProduct.stock : ''} placeholder="Stock" />
          <input name="image" required type="url" defaultValue={editingProduct ? editingProduct.image : ''} placeholder="Image URL (https://...)" />
          <button type="submit" disabled={saving}>{saving ? 'Saving...' : editingProduct ? 'Update Product' : 'Save Product'}</button>
        </form>
      )}
      <section className="table-card">
        {loading ? <p className="admin-empty">Loading products...</p> : products.length === 0 ? (
          <p className="admin-empty">No products yet. Use Add Product to create the first listing.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td className="table-product"><img src={product.image} alt="" /><b>{product.name}</b></td>
                    <td>{product.category}</td>
                    <td>₹{product.price.toLocaleString('en-IN')}</td>
                    <td>{product.stock}</td>
                    <td>
                      <div className="table-actions">
                        <button type="button" title={`Edit ${product.name}`} onClick={() => startEdit(product)}><Edit /></button>
                        <button type="button" title={`Delete ${product.name}`} onClick={() => deleteProduct(product._id)}><Trash2 /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminProducts;
