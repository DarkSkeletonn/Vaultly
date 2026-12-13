const express = require("express");
const router = express.Router();

const {
  createItem,
  getAllItems,
  searchItems,
  deleteItem,
  updateItem,
  updateContentByPath,
  itemExists
} = require("../database/itemRepository");

const {
  getOrCreateFolder
} = require("../database/folderRepository");

const {
  detectSource
} = require("../services/sourceDetector");

const {
  parseShare
} = require("../services/shareParser");

const {
  generateAITags,
  expandQuery
} = require("../services/aiService");

const {
  fetchMetadata
} = require("../services/metadataService");

const {
  createTag
} = require("../database/tagRepository");

const GENERIC_TITLES = [
  "Shared Content",
  "Pinterest Pin",
  "Reddit Post",
  "YouTube Video",
  "Instagram Reel"
];

router.post("/", (req, res) => {

  const {
    title,
    source,
    type,
    content,
    folderId
  } = req.body;

  const id = createItem(
    title,
    source,
    type,
    content,
    null,
    folderId
  );

  res.status(201).json({
    id,
    message: "Item Saved Successfully"
  });

});

router.get("/", (req, res) => {

  const items = getAllItems();

  res.json(items);

});

router.get("/search", (req, res) => {

  const query = req.query.q;

  const results = searchItems(query);

  res.json(results);

});

// AI natural-language search (Hinglish supported)
router.get("/ai-search", async (req, res) => {

  const q = (req.query.q || "").trim();

  if (!q) {
    return res.json({ keywords: [], results: [] });
  }

  const keywords =
    await expandQuery(q);

  const merged = new Map();

  const words =
    q.split(/\s+/).filter(w => w.length > 2);

  for (const term of [q, ...keywords, ...words]) {
    for (const item of searchItems(term)) {
      merged.set(item.id, item);
    }
  }

  res.json({
    keywords,
    results: [...merged.values()]
  });

});

router.delete("/:id", (req, res) => {

  const id = req.params.id;

  const result = deleteItem(id);

  if(result.changes === 0) {
    return res.status(404).json({
      message: "Item not found"
    });
  }

  res.json({
    message: "Item deleted successfully"
  });

});

router.put("/:id", (req, res) => {

  const { title, source, type, content } = req.body;

  const result = updateItem(
    req.params.id,
    title,
    source,
    type,
    content
  );

  res.json({
    message: "Item updated"
  });

});

router.post("/share", async (req, res) => {

  const { sharedText } = req.body;

  const detected =
    detectSource(sharedText);

  const source =
    detected.source;

  const folderName =
    detected.folderName;

  const parsed =
    parseShare(
      source,
      sharedText
    );

  let title =
    parsed.title;

  const url =
    parsed.content;

  // URL se real title/description nikalo (AI tagging ke liye)
  const meta =
    await fetchMetadata(url);

  if (meta.title && GENERIC_TITLES.includes(title)) {
    title = meta.title;
  }

  const type =
    parsed.type;

  const existingItem =
    itemExists(url);

  if (existingItem) {
    return res.json({
      message: "Already saved"
    });
  }

  const folderId =
  getOrCreateFolder(folderName);

  const id = createItem(
    title,
    source,
    type,
    url,
    null,
    folderId
  );

  // Background mein Claude se auto-tags (response block nahi hota)
  generateAITags(title, url, source, meta.description)
    .then(tags => tags.forEach(tag => createTag(id, tag)))
    .catch(err => console.error(err));

  res.status(201).json({
    id,
    source,
    type,
    folderId,
    message: "Shared item saved"
  });

});

router.post("/index", (req, res) => {

  const {
    title,
    path,
    type,
    content,
    folderId
  } = req.body;

  const id = createItem(
    title,
    "Gallery",
    type,
    content || "",
    path,
    folderId
  );

  if (content) {
    updateContentByPath(
      path,
      content
    );
  }

  res.status(201).json({
    id,
    message: "Indexed successfully"
  });

});

module.exports = router;