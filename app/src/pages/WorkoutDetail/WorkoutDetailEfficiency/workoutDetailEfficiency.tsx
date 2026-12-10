import React from 'react'
import { Row, Col, Card } from 'antd'
import TrainingLoad from './TrainingLoad/trainingLoad'
import './workoutDetailEfficiency.scss'

const TypeDistribution: React.FC = () => {
  return (
    <Card>
      sd
    </Card>
  )
}


const DetailEfficiencyPage: React.FC = () => {
  return (
    <div className="efficiency-detail">
      <Row gutter={[16, 16]}>
        <Col xs={24} md={24} lg={24}>
          <TrainingLoad />
        </Col>
        {/* <Col xs={24} md={12} lg={12}>
          <TypeDistribution />
        </Col> */}
      </Row>
    </div>
  )
}

export default DetailEfficiencyPage
