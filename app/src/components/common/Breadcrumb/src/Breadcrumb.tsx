import React, { useMemo } from 'react'
import { Link, useMatches } from 'react-router-dom'
import { Breadcrumb } from 'antd'
import { HomeOutlined } from '@ant-design/icons'
import './Breadcrumb.scss'

export const BreadcrumbComponent: React.FC = () => {
  const matches = useMatches()

  const items = useMemo(() => {
    if (!matches) return []

    return matches
      .filter((match: any) => match.handle?.title)
      .map((match: any, index: number, array: any[]) => {
        const isLast = index === array.length - 1
        const isFirst = index === 0
        const title = match.handle.title

        const label = (
          <span>
            {isFirst && <HomeOutlined style={{ marginRight: 6 }} />}
            {title}
          </span>
        )

        return {
          key: match.pathname,
          title: isLast ? label : <Link to={match.pathname}>{label}</Link>,
        }
      })
  }, [matches])

  return (
    <div className="common-breadcrumb">
      <Breadcrumb items={items} />
    </div>
  )
}
