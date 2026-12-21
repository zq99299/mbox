// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 示例数据生成器
 *
 * 管理 CodeDiff 工具的示例数据
 *
 * @module tools/mbox-code-diff/utils/sampleDataGenerator
 */

import type { LanguageType } from '../../../stores/codeDiffStore';

/**
 * 示例数据配置接口
 */
export interface SampleDataConfig {
  /**
   * 示例数据 ID
   */
  id: string;
  /**
   * 显示名称
   */
  name: string;
  /**
   * 对应语言
   */
  language: LanguageType;
  /**
   * 语言显示名称（用于分组）
   */
  languageName: string;
  /**
   * 旧代码
   */
  oldCode: string;
  /**
   * 新代码
   */
  newCode: string;
}

/**
 * 示例数据列表
 *
 * 包含多种语言的示例数据，用于演示代码对比功能
 */
export const SAMPLE_DATA_LIST: SampleDataConfig[] = [
  // ========================================
  // JSON 示例数据
  // ========================================
  {
    id: 'simple-json',
    name: '简单 JSON 对比',
    language: 'json',
    languageName: 'JSON',
    oldCode: JSON.stringify({
      name: 'John',
      age: 30,
      city: 'New York',
      isActive: true
    }, null, 2),
    newCode: JSON.stringify({
      name: 'John',
      age: 31,
      city: 'Los Angeles',
      country: 'USA',
      isActive: true,
      email: 'john@example.com'
    }, null, 2)
  },
  {
    id: 'complex-json',
    name: '复杂 JSON 对比',
    language: 'json',
    languageName: 'JSON',
    oldCode: JSON.stringify({
      users: [
        { id: 1, name: 'Alice', role: 'admin' },
        { id: 2, name: 'Bob', role: 'user' }
      ],
      settings: {
        theme: 'light',
        notifications: true
      }
    }, null, 2),
    newCode: JSON.stringify({
      users: [
        { id: 1, name: 'Alice', role: 'super-admin' },
        { id: 2, name: 'Bob', role: 'user' },
        { id: 3, name: 'Charlie', role: 'user' }
      ],
      settings: {
        theme: 'dark',
        notifications: true,
        language: 'en'
      }
    }, null, 2)
  },
  {
    id: 'api-response-json',
    name: 'API 响应对比',
    language: 'json',
    languageName: 'JSON',
    oldCode: JSON.stringify({
      code: 200,
      message: 'Success',
      data: {
        total: 100,
        page: 1,
        pageSize: 10,
        list: [
          { id: 1, title: 'Item 1', status: 'active' },
          { id: 2, title: 'Item 2', status: 'inactive' }
        ]
      }
    }, null, 2),
    newCode: JSON.stringify({
      code: 200,
      message: 'Success',
      data: {
        total: 150,
        page: 1,
        pageSize: 10,
        list: [
          { id: 1, title: 'Item 1 Updated', status: 'active' },
          { id: 2, title: 'Item 2', status: 'active' },
          { id: 3, title: 'Item 3', status: 'active' }
        ]
      },
      timestamp: '2024-01-15T10:30:00Z'
    }, null, 2)
  },

  // ========================================
  // JavaScript 示例数据
  // ========================================
  {
    id: 'javascript-function',
    name: '函数重构对比',
    language: 'javascript',
    languageName: 'JavaScript',
    oldCode: `function greet(name) {
  return 'Hello, ' + name;
}

const user = 'Alice';
console.log(greet(user));`,
    newCode: `function greet(name, greeting = 'Hello') {
  return greeting + ', ' + name + '!';
}

const user = 'Bob';
console.log(greet(user, 'Hi'));
console.log(greet(user));`
  },
  {
    id: 'javascript-class',
    name: '类定义对比',
    language: 'javascript',
    languageName: 'JavaScript',
    oldCode: `class User {
  constructor(name, email) {
    this.name = name;
    this.email = email;
  }

  getInfo() {
    return this.name + ' (' + this.email + ')';
  }
}`,
    newCode: `class User {
  constructor(name, email, role = 'user') {
    this.name = name;
    this.email = email;
    this.role = role;
    this.createdAt = new Date();
  }

  getInfo() {
    return \`\${this.name} (\${this.email}) - \${this.role}\`;
  }

  isAdmin() {
    return this.role === 'admin';
  }
}`
  },

  // ========================================
  // TypeScript 示例数据
  // ========================================
  {
    id: 'typescript-interface',
    name: '接口定义对比',
    language: 'typescript',
    languageName: 'TypeScript',
    oldCode: `interface User {
  id: number;
  name: string;
  email: string;
}

function getUser(id: number): User {
  return { id, name: 'John', email: 'john@example.com' };
}`,
    newCode: `interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'guest';
  createdAt: Date;
  updatedAt?: Date;
}

function getUser(id: number): User {
  return {
    id,
    name: 'John',
    email: 'john@example.com',
    role: 'user',
    createdAt: new Date()
  };
}`
  },
  {
    id: 'typescript-generic',
    name: '泛型函数对比',
    language: 'typescript',
    languageName: 'TypeScript',
    oldCode: `function getFirstItem<T>(items: T[]): T | undefined {
  return items[0];
}

const numbers = [1, 2, 3];
const first = getFirstItem(numbers);`,
    newCode: `function getFirstItem<T>(items: T[]): T | undefined {
  if (items.length === 0) {
    return undefined;
  }
  return items[0];
}

function getLastItem<T>(items: T[]): T | undefined {
  if (items.length === 0) {
    return undefined;
  }
  return items[items.length - 1];
}

const numbers = [1, 2, 3];
const first = getFirstItem(numbers);
const last = getLastItem(numbers);`
  },

  // ========================================
  // Python 示例数据
  // ========================================
  {
    id: 'python-function',
    name: '函数定义对比',
    language: 'python',
    languageName: 'Python',
    oldCode: `def calculate_area(width, height):
    return width * height

result = calculate_area(10, 20)
print(f"Area: {result}")`,
    newCode: `def calculate_area(width: float, height: float) -> float:
    """Calculate the area of a rectangle."""
    if width < 0 or height < 0:
        raise ValueError("Dimensions must be positive")
    return width * height

def calculate_perimeter(width: float, height: float) -> float:
    """Calculate the perimeter of a rectangle."""
    return 2 * (width + height)

result = calculate_area(10, 20)
print(f"Area: {result}")`
  },
  {
    id: 'python-class',
    name: '类定义对比',
    language: 'python',
    languageName: 'Python',
    oldCode: `class User:
    def __init__(self, name, email):
        self.name = name
        self.email = email

    def get_info(self):
        return f"{self.name} ({self.email})"`,
    newCode: `class User:
    def __init__(self, name: str, email: str, role: str = "user"):
        self.name = name
        self.email = email
        self.role = role
        self.created_at = datetime.now()

    def get_info(self) -> str:
        return f"{self.name} ({self.email}) - {self.role}"

    def is_admin(self) -> bool:
        return self.role == "admin"`
  },

  // ========================================
  // Java 示例数据
  // ========================================
  {
    id: 'java-class',
    name: '类定义对比',
    language: 'java',
    languageName: 'Java',
    oldCode: `public class User {
    private String name;
    private String email;

    public User(String name, String email) {
        this.name = name;
        this.email = email;
    }

    public String getInfo() {
        return name + " (" + email + ")";
    }
}`,
    newCode: `public class User {
    private String name;
    private String email;
    private String role;
    private LocalDateTime createdAt;

    public User(String name, String email) {
        this(name, email, "user");
    }

    public User(String name, String email, String role) {
        this.name = name;
        this.email = email;
        this.role = role;
        this.createdAt = LocalDateTime.now();
    }

    public String getInfo() {
        return name + " (" + email + ") - " + role;
    }

    public boolean isAdmin() {
        return "admin".equals(role);
    }
}`
  },

  // ========================================
  // CSS 示例数据
  // ========================================
  {
    id: 'css-styles',
    name: '样式规则对比',
    language: 'css',
    languageName: 'CSS',
    oldCode: `.container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.button {
  background-color: #007bff;
  color: white;
  padding: 10px 20px;
  border-radius: 4px;
}`,
    newCode: `.container {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 24px;
  box-sizing: border-box;
}

.button {
  background-color: #007bff;
  color: white;
  padding: 12px 24px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.button:hover {
  background-color: #0056b3;
}`
  },

  // ========================================
  // HTML 示例数据
  // ========================================
  {
    id: 'html-structure',
    name: '页面结构对比',
    language: 'html',
    languageName: 'HTML',
    oldCode: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>My Page</title>
</head>
<body>
  <header>
    <h1>Welcome</h1>
  </header>
  <main>
    <p>Hello, World!</p>
  </main>
</body>
</html>`,
    newCode: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Page</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header>
    <nav>
      <h1>Welcome</h1>
      <ul>
        <li><a href="#home">Home</a></li>
        <li><a href="#about">About</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <p>Hello, World!</p>
    <button class="button">Click Me</button>
  </main>
  <footer>
    <p>&copy; 2024 My Page</p>
  </footer>
</body>
</html>`
  },

  // ========================================
  // YAML 示例数据
  // ========================================
  {
    id: 'yaml-config',
    name: '配置文件对比',
    language: 'yaml',
    languageName: 'YAML',
    oldCode: `server:
  port: 3000
  host: localhost

database:
  type: mysql
  host: localhost
  port: 3306
  name: myapp

logging:
  level: info`,
    newCode: `server:
  port: 8080
  host: 0.0.0.0
  ssl:
    enabled: true
    cert: /etc/ssl/cert.pem

database:
  type: postgresql
  host: db.example.com
  port: 5432
  name: myapp_prod
  pool:
    min: 5
    max: 20

logging:
  level: debug
  format: json
  output: /var/log/app.log`
  },

  // ========================================
  // SQL 示例数据
  // ========================================
  {
    id: 'sql-query',
    name: '查询语句对比',
    language: 'sql',
    languageName: 'SQL',
    oldCode: `SELECT
    u.id,
    u.name,
    u.email
FROM users u
WHERE u.status = 'active'
ORDER BY u.created_at DESC
LIMIT 10;`,
    newCode: `SELECT
    u.id,
    u.name,
    u.email,
    u.role,
    COUNT(o.id) as order_count,
    SUM(o.total) as total_spent
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
WHERE u.status = 'active'
  AND u.created_at >= '2024-01-01'
GROUP BY u.id, u.name, u.email, u.role
HAVING COUNT(o.id) > 0
ORDER BY total_spent DESC
LIMIT 10;`
  },

  // ========================================
  // Shell 示例数据
  // ========================================
  {
    id: 'shell-script',
    name: '脚本命令对比',
    language: 'shell',
    languageName: 'Shell',
    oldCode: `#!/bin/bash

# Simple backup script
SOURCE="/var/www/html"
DEST="/backup/www"

echo "Starting backup..."
cp -r $SOURCE $DEST
echo "Backup completed!"`,
    newCode: `#!/bin/bash

# Enhanced backup script with logging and rotation

SOURCE="/var/www/html"
DEST="/backup/www"
LOG="/var/log/backup.log"
RETENTION_DAYS=7

log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a $LOG
}

log "Starting backup..."

# Create backup with timestamp
TIMESTAMP=$(date '+%Y%m%d_%H%M%S')
BACKUP_DIR="$DEST/backup_$TIMESTAMP"
mkdir -p $BACKUP_DIR

# Copy files with progress
rsync -av --progress $SOURCE/ $BACKUP_DIR/

# Remove old backups
find $DEST -type d -name "backup_*" -mtime +$RETENTION_DAYS -exec rm -rf {} \\;

log "Backup completed! Size: $(du -sh $BACKUP_DIR | cut -f1)"`
  }
];

/**
 * 根据 ID 获取示例数据
 * @param id - 示例数据 ID
 * @returns 示例数据配置，不存在则返回 undefined
 */
export const getSampleDataById = (id: string): SampleDataConfig | undefined => {
  return SAMPLE_DATA_LIST.find(item => item.id === id);
};

/**
 * 获取所有示例数据
 * @returns 示例数据列表
 */
export const getAllSampleData = (): SampleDataConfig[] => {
  return SAMPLE_DATA_LIST;
};

/**
 * 获取按语言分组的示例数据
 * @returns 按语言分组的示例数据 Map
 */
export const getGroupedSampleData = (): Map<string, SampleDataConfig[]> => {
  const grouped = new Map<string, SampleDataConfig[]>();
  SAMPLE_DATA_LIST.forEach(item => {
    const group = item.languageName;
    if (!grouped.has(group)) {
      grouped.set(group, []);
    }
    grouped.get(group)!.push(item);
  });
  return grouped;
};
