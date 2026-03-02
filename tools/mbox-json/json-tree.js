class JsonTree {
  constructor(container, data) {
    this.container = container;
    this.data = data;
    this.render();
  }

  render() {
    this.container.innerHTML = '';
    const tree = document.createElement('div');
    tree.className = 'json-tree';
    this.renderNode(tree, this.data, 'root');
    this.container.appendChild(tree);
  }

  renderNode(parent, data, key, hasComma = false) {
    const node = document.createElement('div');
    node.className = 'json-tree-node';

    const dataType = this.getType(data);

    if (dataType === 'object' || dataType === 'array') {
      let isEmpty = false;
      if (dataType === 'object') {
        isEmpty = typeof data === 'object' && data !== null && Object.keys(data).length === 0;
      } else if (dataType === 'array') {
        isEmpty = Array.isArray(data) && data.length === 0;
      }
      const isRoot = key === 'root';
      const isArray = dataType === 'array';

      if (!isEmpty && !isRoot) {
        const toggle = document.createElement('span');
        toggle.className = 'json-tree-toggle';
        toggle.addEventListener('click', () => {
          const children = node.querySelector('.json-tree-children');
          if (children) {
            const isCollapsed = node.classList.contains('collapsed');
            const lengthElement = node.querySelector('.json-tree-array-length');
            if (isCollapsed) {
              children.style.display = 'block';
              node.classList.remove('collapsed');
              toggle.classList.add('expanded');
              if (lengthElement) {
                lengthElement.style.visibility = 'hidden';
                lengthElement.style.display = 'none';
              }
            } else {
              children.style.display = 'none';
              node.classList.add('collapsed');
              toggle.classList.remove('expanded');
              if (lengthElement) {
                lengthElement.style.visibility = 'visible';
                lengthElement.style.display = 'inline';
              }
            }
          }
        });
        node.appendChild(toggle);
      } else if (!isRoot) {
        const toggle = document.createElement('span');
        toggle.className = 'json-tree-toggle';
        toggle.style.visibility = 'hidden';
        node.appendChild(toggle);
      }

      if (key !== 'root' && key !== '') {
        const keyElement = document.createElement('span');
        keyElement.className = 'json-tree-key';
        keyElement.textContent = `"${key}"`;
        node.appendChild(keyElement);
        
        const separator = document.createElement('span');
        separator.className = 'json-tree-separator';
        separator.textContent = ':';
        node.appendChild(separator);
      }

      const startBracket = document.createElement('span');
      startBracket.className = 'json-tree-bracket';
      startBracket.textContent = dataType === 'object' ? '{' : '[';
      node.appendChild(startBracket);

      if (!isEmpty) {
        const children = document.createElement('div');
        children.className = 'json-tree-children';
        children.style.display = 'none';
        
        if (dataType === 'object') {
          const entries = Object.entries(data);
          entries.forEach(([k, v], index) => {
            const entryWrapper = document.createElement('div');
            this.renderNode(entryWrapper, v, k, index < entries.length - 1);
            children.appendChild(entryWrapper);
          });
        } else if (dataType === 'array') {
          data.forEach((item, index, array) => {
            const arrayWrapper = document.createElement('div');
            this.renderNode(arrayWrapper, item, '', index < array.length - 1);
            children.appendChild(arrayWrapper);
          });
        }

        node.appendChild(children);
      }

      const endBracket = document.createElement('span');
      endBracket.className = 'json-tree-bracket';
      endBracket.textContent = dataType === 'object' ? '}' : ']';
      node.appendChild(endBracket);
      
      // 添加逗号
      if (hasComma) {
        const comma = document.createElement('span');
        comma.className = 'json-tree-separator';
        comma.textContent = ',';
        comma.style.marginLeft = '5px';
        node.appendChild(comma);
      }
      
      // 添加元素个数显示（数组和对象，折叠时显示）
      if ((dataType === 'array' || dataType === 'object') && !isEmpty) {
        const lengthElement = document.createElement('span');
        lengthElement.className = 'json-tree-array-length';
        const count = dataType === 'array' ? data.length : Object.keys(data).length;
        lengthElement.textContent = ` // ${count} items`;
        lengthElement.style.visibility = 'visible';
        lengthElement.style.display = 'inline';
        node.appendChild(lengthElement);
      }

      // 默认只展开根节点第一层
      if (!isRoot) {
        node.classList.add('collapsed');
      } else {
        // 根节点的子节点默认展开
        const children = node.querySelector('.json-tree-children');
        const toggle = node.querySelector('.json-tree-toggle');
        const lengthElement = node.querySelector('.json-tree-array-length');
        if (children) {
          children.style.display = 'block';
          // 展开根节点的子节点，并隐藏它们的元素个数
          const childNodes = children.querySelectorAll('.json-tree-node');
          childNodes.forEach(childNode => {
            const childChildren = childNode.querySelector('.json-tree-children');
            const childToggle = childNode.querySelector('.json-tree-toggle');
            const childLengthElement = childNode.querySelector('.json-tree-array-length');
            if (childChildren) {
              childChildren.style.display = 'block';
            }
            if (childToggle) {
              childToggle.classList.add('expanded');
            }
            if (childLengthElement) {
              childLengthElement.style.visibility = 'hidden';
              childLengthElement.style.display = 'none';
            }
          });
        }
        if (toggle) {
          toggle.classList.add('expanded');
        }
        // 根节点不显示元素个数
        if (lengthElement) {
          lengthElement.remove();
        }
      }
    } else {
      if (key !== 'root' && key !== '') {
        const keyElement = document.createElement('span');
        keyElement.className = 'json-tree-key';
        keyElement.textContent = `"${key}"`;
        node.appendChild(keyElement);
        
        const separator = document.createElement('span');
        separator.className = 'json-tree-separator';
        separator.textContent = ':';
        node.appendChild(separator);
      }

      const valueElement = document.createElement('span');
      valueElement.className = `json-tree-${dataType}`;
      
      if (dataType === 'string') {
        valueElement.textContent = `"${data}"`;
      } else if (dataType === 'number') {
        // 处理大整数
        if (Math.abs(data) > Number.MAX_SAFE_INTEGER) {
          valueElement.textContent = data.toString();
        } else {
          valueElement.textContent = data;
        }
      } else {
        valueElement.textContent = data;
      }

      node.appendChild(valueElement);

      // 添加逗号
      if (hasComma) {
        const comma = document.createElement('span');
        comma.className = 'json-tree-separator';
        comma.textContent = ',';
        comma.style.marginLeft = '5px';
        node.appendChild(comma);
      }

      const toggle = document.createElement('span');
      toggle.className = 'json-tree-toggle';
      toggle.style.visibility = 'hidden';
      node.appendChild(toggle);
    }

    parent.appendChild(node);
  }

  getType(value) {
    if (value === null) return 'null';
    if (Array.isArray(value)) return 'array';
    if (typeof value === 'number') return 'number';
    if (typeof value === 'boolean') return 'boolean';
    if (typeof value === 'string') return 'string';
    return 'object';
  }
  
  // 检查对象是否为空
  isEmptyObject(obj) {
    return Object.keys(obj).length === 0;
  }
  
  // 检查数组是否为空
  isEmptyArray(arr) {
    return arr.length === 0;
  }

  update(data) {
    this.data = data;
    this.render();
  }
}

// 导出 JsonTree 类
if (typeof module !== 'undefined' && module.exports) {
  module.exports = JsonTree;
} else if (typeof window !== 'undefined') {
  window.JsonTree = JsonTree;
}
