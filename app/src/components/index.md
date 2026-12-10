├── components/              # 表现层：共享 UI 组件
│   ├── common/              # 通用基础组件 (与业务无关)
│   │   ├── Button/
│   │   ├── Table/
│   │   └── ...
│   ├── business/            # 业务组件 (与具体业务相关)
│   │   ├── UserForm/
│   │   ├── ProductCard/
│   │   └── ...
│   └── layouts/             # 布局组件
│       ├── MainLayout.tsx   # 主布局 (侧边栏 + 顶部栏)
│       └── AuthLayout.tsx   # 认证页面布局 (登录/注册)
