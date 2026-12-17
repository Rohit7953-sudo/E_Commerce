const mongoose = require('mongoose');
const Product = require('../models/Product');

const editableFields = ['name', 'description', 'price', 'category', 'stock', 'image'];

function isValidProductInput(productData, requireAllFields) {
  if (!productData || typeof productData !== 'object' || Array.isArray(productData)) {
    return false;
  }

  const fieldsToCheck = requireAllFields
    ? editableFields
    : Object.keys(productData);

  if (fieldsToCheck.length === 0 || fieldsToCheck.some((field) => !editableFields.includes(field))) {
    return false;
  }

  return fieldsToCheck.every((field) => {
    const value = productData[field];
    if (value === undefined || value === null) return false;
    if (['name', 'description', 'category'].includes(field)) {
      return typeof value === 'string' && value.trim().length > 0;
    }
    if (field === 'image') {
      if (typeof value !== 'string') return false;
      try {
        const imageUrl = new URL(value);
        return ['http:', 'https:'].includes(imageUrl.protocol);
      } catch {
        return false;
      }
    }
    if (field === 'price') {
      return typeof value === 'number' && Number.isFinite(value) && value >= 0;
    }
    if (field === 'stock') {
      return Number.isInteger(value) && value >= 0;
    }
    return false;
  });
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function getProducts(req, res) {
  try {
    const { search, category, minPrice, maxPrice } = req.query;
    const filter = {};

    if (
      (search !== undefined && typeof search !== 'string')
      || (category !== undefined && typeof category !== 'string')
    ) {
      return res.status(400).json({
        success: false,
        message: 'search and category must each be a single text value',
      });
    }

    if (search) {
      filter.name = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }
    if (category) {
      filter.category = { $regex: `^${escapeRegex(category.trim())}$`, $options: 'i' };
    }

    const priceFilter = {};
    if (minPrice !== undefined) {
      priceFilter.$gte = Number(minPrice);
      if (!Number.isFinite(priceFilter.$gte) || priceFilter.$gte < 0) {
        return res.status(400).json({ success: false, message: 'minPrice must be a non-negative number' });
      }
    }
    if (maxPrice !== undefined) {
      priceFilter.$lte = Number(maxPrice);
      if (!Number.isFinite(priceFilter.$lte) || priceFilter.$lte < 0) {
        return res.status(400).json({ success: false, message: 'maxPrice must be a non-negative number' });
      }
    }
    if (
      priceFilter.$gte !== undefined
      && priceFilter.$lte !== undefined
      && priceFilter.$gte > priceFilter.$lte
    ) {
      return res.status(400).json({ success: false, message: 'minPrice cannot be greater than maxPrice' });
    }
    if (Object.keys(priceFilter).length > 0) {
      filter.price = priceFilter;
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    return res.json({ success: true, count: products.length, products });
  } catch (error) {
    console.error('Unable to retrieve products:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve products',
    });
  }
}

async function getProductById(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    return res.json({ success: true, product });
  } catch (error) {
    console.error('Unable to retrieve product:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve product',
    });
  }
}

async function createProduct(req, res) {
  try {
    if (!isValidProductInput(req.body, true)) {
      return res.status(400).json({
        success: false,
        message: 'Provide name, description, price, category, stock and image with valid values',
      });
    }

    const product = await Product.create(req.body);
    return res.status(201).json({
      success: true,
      message: 'Product created',
      product,
    });
  } catch (error) {
    console.error('Unable to create product:', error.message);
    return res.status(400).json({
      success: false,
      message: 'Unable to create product',
    });
  }
}

async function updateProduct(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID' });
    }
    if (!isValidProductInput(req.body, false)) {
      return res.status(400).json({
        success: false,
        message: 'Provide at least one editable product field with a valid value',
      });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true },
    );
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    return res.json({ success: true, message: 'Product updated', product });
  } catch (error) {
    console.error('Unable to update product:', error.message);
    return res.status(400).json({
      success: false,
      message: 'Unable to update product',
    });
  }
}

async function deleteProduct(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID' });
    }

    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    return res.json({ success: true, message: 'Product deleted' });
  } catch (error) {
    console.error('Unable to delete product:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to delete product',
    });
  }
}

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
