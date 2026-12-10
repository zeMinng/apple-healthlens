import React, { useMemo } from 'react'
import { 
  Flex, Form, Tag, Select, Input, Card, Table,
  type TableColumnsType,
} from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { floor } from 'lodash-es'
import dayjs, { formatDateTime, formatDuration } from '@/plugins/dayJs'
import { WorkoutTypeDisplay, type Workout } from '@/type'
import { getPace } from '@/hooks/weight/useWeight'
import { useWorkoutStore } from '@/store/modules/healthStore'
import './workoutDetailTable.scss'

const { Search } = Input

const columns: TableColumnsType<Workout> = [
  {
    title: '训练类型',
    dataIndex: 'workout_type',
    key: 'workout_type',
    // width: 150,
    render: (type: string) => {
      const display = WorkoutTypeDisplay[type] || WorkoutTypeDisplay['unknown']
      return (
        <Tag color={display.color} style={{ borderColor: display.color }}>
          {display.icon} {display.label}
        </Tag>
      )
    },
  },
  {
    title: '开始时间',
    dataIndex: 'start_date',
    key: 'start_date',
    // width: 180,
    render: (date: string) => formatDateTime(date),
    sorter: (a, b) => dayjs(a.start_date || '').unix() - dayjs(b.start_date || '').unix(),
  },
  {
    title: '结束时间',
    dataIndex: 'end_date',
    key: 'end_date',
    // width: 180,
    render: (date: string) => formatDateTime(date),
  },
  {
    title: '体能训练时间',
    dataIndex: 'duration',
    key: 'duration',
    // width: 120,
    render: (duration: number) => formatDuration(duration),
    sorter: (a, b) => (a.duration || 0) - (b.duration || 0),
  },
  {
    title: '距离',
    dataIndex: 'distance',
    key: 'distance',
    render: (distance: number) => distance > 0 ? `${floor(distance, 2)} 公里` : '-',
    sorter: (a, b) => (a.distance || 0) - (b.distance || 0),
  },
  {
    title: '动态千卡',
    dataIndex: 'energy',
    key: 'energy',
    render: (energy: number) => `${floor(energy)} 千卡`,
    sorter: (a, b) => (a.energy || 0) - (b.energy || 0),
  },
  {
    title: '平均配速',
    dataIndex: ['statistics', 'running_speed'],
    key: 'running_speed',
    render: (_, record) => getPace(record),
  },
  {
    title: '平均心率',
    dataIndex: ['statistics', 'heart_rate'],
    key: 'heart_rate',
    render: (a) => a.average ? `${floor(a.average)} 次/分` : '-',
  },
  {
    title: '来源设备',
    dataIndex: 'source_name',
    key: 'source_name',
  },
]

/**
 * 训练与练习详情页：Table 组件，主要展示所有的训练记录列表
 */
const WorkoutDetailTable: React.FC = () => {
  const [form] = Form.useForm()
  const workoutType = Form.useWatch('workout_type', form)
  const search = Form.useWatch('search', form)

  const { workoutData } = useWorkoutStore()

  const filteredWorkouts = useMemo(() => {
    let filtered = [...workoutData.workouts].reverse()

    // 根据训练类型过滤
    if (workoutType) {
      filtered = filtered.filter(workout => workout.workout_type === workoutType)
    }

    // 根据搜索关键词过滤（搜索训练类型的显示名称）
    if (search && search.trim()) {
      const searchLower = search.trim().toLowerCase()
      filtered = filtered.filter(workout => {
        if (!workout.workout_type) return false
        const display = WorkoutTypeDisplay[workout.workout_type] || WorkoutTypeDisplay['unknown']
        const label = display.label.toLowerCase()
        return label.includes(searchLower)
      })
    }

    return filtered
  }, [workoutData.workouts, workoutType, search])

  return (
    <div className="workout-detail-table">
      <Card>
        <Flex justify="space-between" align="center" className="table-header" wrap="wrap">
          <div className="table-title">训练记录列表</div>
          <div className="table-filters">
            <Form
              layout="inline"
              form={form}
              // onValuesChange={onFormLayoutChange}
            >
              <Form.Item label="训练类型" name="workout_type">
                <Select
                  options={Object.entries(WorkoutTypeDisplay).map(([key, value]) => ({
                    label: `${value.icon} ${value.label}`, value: key,
                  }))}
                  allowClear
                  placeholder="请选择训练类型"
                  style={{ width: 200 }}
                />
              </Form.Item>
              <Form.Item label="搜索" name="search">
                <Search 
                  placeholder="搜索运动类型"
                  allowClear
                  style={{ width: 200 }}
                  prefix={<SearchOutlined />}
                />
              </Form.Item>
            </Form>
          </div>
        </Flex>

        <Table
          columns={columns}
          dataSource={filteredWorkouts}
          rowKey={(record) => `${record.start_ts}_${record.workout_type}_${record.start_date}`}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
          scroll={{ x: 'max-content' }}
        />
      </Card>
    </div>
  )
}

export default WorkoutDetailTable
