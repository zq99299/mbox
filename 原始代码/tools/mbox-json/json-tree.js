class JsonTree {
  constructor(container, data, options = {}) {
    this.container = container;
    this.data = data;
    this.options = {
      defaultExpanded: false, // 默认折叠所有节点
      ...options
    };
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
    // 创建节点元素
    const node = document.createElement('div');
    node.className = 'json-tree-node';
    // 为节点添加唯一标识
    node.setAttribute('data-key', key);

    // 获取数据类型
    const dataType = this.getType(data);

    if (dataType === 'object' || dataType === 'array') {
      // 检查是否为空
      let isEmpty = false;
      if (dataType === 'object') {
        isEmpty = typeof data === 'object' && data !== null && Object.keys(data).length === 0;
      } else if (dataType === 'array') {
        isEmpty = Array.isArray(data) && data.length === 0;
      }
      
      const isRoot = key === 'root';
      const isArray = dataType === 'array';
      console.log('Rendering node for:', key, 'dataType:', dataType, 'isEmpty:', isEmpty);

      // 添加展开/折叠按钮
      if (!isEmpty && !isRoot) {
        const toggle = document.createElement('span');
        toggle.className = 'json-tree-toggle';
        
        // 绑定点击事件
        toggle.addEventListener('click', function(e) {
          e.stopPropagation(); // 阻止事件冒泡
          
          // 调试信息：打印 this 的值
          console.log('Toggle element:', this);
          console.log('Toggle parent:', this.parentElement);
          console.log('Toggle parent class:', this.parentElement.className);
          
          // 获取当前节点
          const currentNode = this.closest('.json-tree-node');
          console.log('Current node:', currentNode);
          
          // 获取当前节点的 key
          const currentKey = currentNode.getAttribute('data-key');
          console.log('Current key:', currentKey);
          
          // 获取子元素
          const children = currentNode.querySelector('.json-tree-children');
          console.log('Children:', children);
          
          if (children) {
            // 检查当前节点是否折叠
            const isCollapsed = currentNode.classList.contains('collapsed');
            // 直接从节点的属性中获取 lengthElement
            const lengthElement = currentNode._lengthElement;
            
            console.log('Toggle clicked for:', currentKey, 'isCollapsed:', isCollapsed);
            console.log('Length element:', lengthElement);
            if (lengthElement) {
              console.log('Length element visibility:', lengthElement.style.visibility);
              console.log('Length element display:', lengthElement.style.display);
            }
            
            if (isCollapsed) {
              // 展开节点
              currentNode.classList.remove('collapsed');
              this.classList.add('expanded');
              
              // 隐藏元素个数显示
              if (lengthElement) {
                lengthElement.style.visibility = 'hidden';
                lengthElement.style.display = 'none';
                console.log('Hiding length element for:', currentKey);
                console.log('After hiding - visibility:', lengthElement.style.visibility);
                console.log('After hiding - display:', lengthElement.style.display);
              }
              
              // 展开父元素时，确保子元素的元素个数显示状态与折叠状态一致
              const childNodes = children.querySelectorAll('.json-tree-node');
              childNodes.forEach(childNode => {
                const childIsCollapsed = childNode.classList.contains('collapsed');
                const childLengthElement = childNode.querySelector('.json-tree-array-length');
                if (childLengthElement) {
                  if (childIsCollapsed) {
                    childLengthElement.style.visibility = 'visible';
                    childLengthElement.style.display = 'inline';
                  } else {
                    childLengthElement.style.visibility = 'hidden';
                    childLengthElement.style.display = 'none';
                  }
                }
              });
            } else {
              // 折叠节点
              currentNode.classList.add('collapsed');
              this.classList.remove('expanded');
              
              // 显示元素个数显示
              if (lengthElement) {
                lengthElement.style.visibility = 'visible';
                lengthElement.style.display = 'inline';
                console.log('Showing length element for:', currentKey);
                console.log('After showing - visibility:', lengthElement.style.visibility);
                console.log('After showing - display:', lengthElement.style.display);
              }
            }
          }
        });
        
        node.appendChild(toggle);
      } else if (!isRoot) {
        // 为空节点添加不可见的 toggle 按钮
        const toggle = document.createElement('span');
        toggle.className = 'json-tree-toggle';
        toggle.style.visibility = 'hidden';
        node.appendChild(toggle);
      }

      // 添加键名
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

      // 添加开始括号
      const startBracket = document.createElement('span');
      startBracket.className = 'json-tree-bracket';
      startBracket.textContent = dataType === 'object' ? '{' : '[';
      node.appendChild(startBracket);

      // 添加子元素
      if (!isEmpty) {
        const children = document.createElement('div');
        children.className = 'json-tree-children';
        
        if (dataType === 'object') {
          // 遍历对象的键值对
          const entries = Object.entries(data);
          entries.forEach(([k, v], index) => {
            const entryWrapper = document.createElement('div');
            this.renderNode(entryWrapper, v, k, index < entries.length - 1);
            children.appendChild(entryWrapper);
          });
        } else if (dataType === 'array') {
          // 遍历数组的元素
          data.forEach((item, index, array) => {
            const arrayWrapper = document.createElement('div');
            this.renderNode(arrayWrapper, item, '', index < array.length - 1);
            children.appendChild(arrayWrapper);
          });
        }

        node.appendChild(children);
      }

      // 添加结束括号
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
      let lengthElement = null;
      if ((dataType === 'array' || dataType === 'object') && !isEmpty) {
        lengthElement = document.createElement('span');
        lengthElement.className = 'json-tree-array-length';
        lengthElement.setAttribute('data-key', key);
        const count = dataType === 'array' ? data.length : Object.keys(data).length;
        lengthElement.textContent = ` // ${count} items`;
        node.appendChild(lengthElement);
        // 将 lengthElement 作为节点的属性保存起来，以便在事件监听器中直接访问
        node._lengthElement = lengthElement;
        console.log('Added length element for:', key, 'count:', count);
      }

      // 根据默认展开选项决定节点状态
      if (!isRoot) {
        if (this.options.defaultExpanded) {
          // 默认展开所有节点
          node.classList.remove('collapsed');
          const toggle = node.querySelector('.json-tree-toggle');
          if (toggle) {
            toggle.classList.add('expanded');
          }
          // 展开状态下隐藏元素个数
          if (lengthElement) {
            lengthElement.style.visibility = 'hidden';
            lengthElement.style.display = 'none';
          }
        } else {
          // 默认折叠所有节点
          node.classList.add('collapsed');
          // 折叠状态下显示元素个数
          if (lengthElement) {
            lengthElement.style.visibility = 'visible';
            lengthElement.style.display = 'inline';
          }
        }
      } else {
        // 根节点始终展开
        node.classList.remove('collapsed');
        const toggle = node.querySelector('.json-tree-toggle');
        if (toggle) {
          toggle.classList.add('expanded');
        }
        // 根节点不显示元素个数
        if (lengthElement) {
          lengthElement.remove();
        }
      }
    } else {
      // 处理基本数据类型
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

      // 添加不可见的 toggle 按钮
      const toggle = document.createElement('span');
      toggle.className = 'json-tree-toggle';
      toggle.style.visibility = 'hidden';
      node.appendChild(toggle);
    }

    // 将节点添加到父元素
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

  // 一键展开所有节点
  expandAll() {
    const tree = this.container.querySelector('.json-tree');
    if (tree) {
      this._toggleAllNodes(tree, false);
    }
  }

  // 一键折叠所有节点
  collapseAll() {
    const tree = this.container.querySelector('.json-tree');
    if (tree) {
      this._toggleAllNodes(tree, true);
    }
  }

  // 递归遍历所有节点并设置其展开/折叠状态
  _toggleAllNodes(node, collapsed) {
    // 处理当前节点
    if (node.classList.contains('json-tree-node')) {
      if (collapsed) {
        node.classList.add('collapsed');
        const toggle = node.querySelector('.json-tree-toggle');
        if (toggle) {
          toggle.classList.remove('expanded');
        }
        // 显示元素个数
        const lengthElement = node._lengthElement;
        if (lengthElement) {
          lengthElement.style.visibility = 'visible';
          lengthElement.style.display = 'inline';
        }
      } else {
        node.classList.remove('collapsed');
        const toggle = node.querySelector('.json-tree-toggle');
        if (toggle) {
          toggle.classList.add('expanded');
        }
        // 隐藏元素个数
        const lengthElement = node._lengthElement;
        if (lengthElement) {
          lengthElement.style.visibility = 'hidden';
          lengthElement.style.display = 'none';
        }
      }
    }

    // 递归处理子节点
    const childNodes = node.querySelectorAll('.json-tree-node');
    childNodes.forEach(childNode => {
      this._toggleAllNodes(childNode, collapsed);
    });
  }
}

// 导出 JsonTree 类
if (typeof module !== 'undefined' && module.exports) {
  module.exports = JsonTree;
} else if (typeof window !== 'undefined') {
  window.JsonTree = JsonTree;
}
