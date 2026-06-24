

const express = require("express");
const router = express.Router();

router.post("/", (req, res) => {
  const { data } = req.body;

  let invalid_entries = [];
  let duplicate_edges = [];
  let edgeSet = new Set();
  let graph = {};
  let children = new Set();


  const isValid = (edge) => /^[A-Z]->[A-Z]$/.test(edge);

  for (let edge of data) {
    edge = edge.trim();

    if (!isValid(edge) || edge.includes("->") === false) {
      invalid_entries.push(edge);
      continue;
    }

    if (edgeSet.has(edge)) {
      if (!duplicate_edges.includes(edge)) {
        duplicate_edges.push(edge);
      }
      continue;
    }

    edgeSet.add(edge);

    let [parent, child] = edge.split("->");

    if (!graph[parent]) graph[parent] = [];
    graph[parent].push(child);

    children.add(child);
  }


  let nodes = new Set([...Object.keys(graph), ...children]);
  let roots = [...nodes].filter(n => !children.has(n));

  if (roots.length === 0) {
    roots = [Array.from(nodes).sort()[0]];
  }


  let visited, stack, hasCycle;

  function dfs(node) {
    if (stack.has(node)) {
      hasCycle = true;
      return 0;
    }

    if (visited.has(node)) return 0;

    visited.add(node);
    stack.add(node);

    let maxDepth = 1;

    if (graph[node]) {
      for (let nei of graph[node]) {
        maxDepth = Math.max(maxDepth, 1 + dfs(nei));
      }
    }

    stack.delete(node);
    return maxDepth;
  }


  function buildTree(node) {
    let obj = {};
    if (graph[node]) {
      for (let child of graph[node]) {
        obj[child] = buildTree(child);
      }
    }
    return obj;
  }

  let hierarchies = [];
  let maxDepth = 0;
  let largestTreeRoot = "";

  for (let root of roots) {
    visited = new Set();
    stack = new Set();
    hasCycle = false;

    let depth = dfs(root);

    if (hasCycle) {
      hierarchies.push({
        root,
        tree: {},
        has_cycle: true
      });
    } else {
      let tree = {};
      tree[root] = buildTree(root);

      hierarchies.push({
        root,
        tree,
        depth
      });

      if (depth > maxDepth || (depth === maxDepth && root < largestTreeRoot)) {
        maxDepth = depth;
        largestTreeRoot = root;
      }
    }
  }

  let total_trees = hierarchies.filter(h => !h.has_cycle).length;
  let total_cycles = hierarchies.filter(h => h.has_cycle).length;

  res.json({
    user_id: "Akshad Kumar",
    email_id: "akshadchitkara@email.com",
    college_roll_number: "2311981047",
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary: {
      total_trees,
      total_cycles,
      largest_tree_root: largestTreeRoot
    }
  });
});

module.exports = router;