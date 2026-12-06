<template>
  <el-dialog
    v-model="visible"
    title="订单详情"
    width="min(820px, calc(100vw - 32px))"
    align-center
    class="order-detail-dialog"
  >
    <div v-if="order" class="order-detail">
      <div class="detail-profile">
        <div class="detail-profile__main">
          <div class="detail-profile__title">
            <h4>{{ order.orderNo }}</h4>
            <el-tag :type="getOrderStatusType(order.status)" effect="light" round>
              {{ getOrderStatusLabel(order.status) }}
            </el-tag>
          </div>
          <p>
            下单时间 {{ formatDateTime(order.createdAt) }} · 订单 ID {{ order.id }}
          </p>
        </div>
        <div class="detail-profile__amount">
          <span>实付金额</span>
          <strong>{{ formatCurrency(order.payAmount) }}</strong>
        </div>
      </div>

      <OrderStatusSteps :order="order" class="detail-steps" />

      <section class="detail-section">
        <div class="detail-section__head">
          <h5>收货信息</h5>
          <span>{{ order.receiver.region }}</span>
        </div>
        <div class="receiver-card">
          <div>
            <strong>{{ order.receiver.name }}</strong>
            <span>{{ order.receiver.phone }}</span>
          </div>
          <p>{{ order.receiver.address }}</p>
        </div>
      </section>

      <section class="detail-section">
        <div class="detail-section__head">
          <h5>商品明细</h5>
          <span>共 {{ order.totalQuantity }} 件</span>
        </div>
        <div class="goods-list">
          <div v-for="item in order.items" :key="item.productId" class="goods-item">
            <ProductImage :src="item.image" :alt="item.name" :size="46" :radius="9" />
            <div class="goods-item__meta">
              <strong>{{ item.name }}</strong>
              <span>
                {{ item.category }} · {{ formatCurrency(item.price) }} × {{ item.quantity }}
              </span>
            </div>
            <strong class="goods-item__subtotal">{{ formatCurrency(item.subtotal) }}</strong>
          </div>
        </div>
      </section>

      <div class="detail-columns">
        <section class="detail-section">
          <div class="detail-section__head">
            <h5>金额信息</h5>
          </div>
          <div class="amount-list">
            <div>
              <span>商品金额</span>
              <strong>{{ formatCurrency(order.goodsAmount) }}</strong>
            </div>
            <div>
              <span>运费</span>
              <strong>{{ formatCurrency(order.freight) }}</strong>
            </div>
            <div>
              <span>优惠金额</span>
              <strong class="is-discount">-{{ formatCurrency(order.discount) }}</strong>
            </div>
            <div class="amount-list__total">
              <span>实付金额</span>
              <strong>{{ formatCurrency(order.payAmount) }}</strong>
            </div>
          </div>
        </section>

        <section class="detail-section">
          <div class="detail-section__head">
            <h5>订单信息</h5>
          </div>
          <div class="info-list">
            <div>
              <span>用户</span>
              <strong>{{ order.userName }}（{{ order.userId }}）</strong>
            </div>
            <div>
              <span>支付方式</span>
              <strong>{{ getPaymentMethodLabel(order.paymentMethod) }}</strong>
            </div>
            <div>
              <span>付款时间</span>
              <strong>{{ formatOptional(order.paidAt) }}</strong>
            </div>
            <div>
              <span>发货时间</span>
              <strong>{{ formatOptional(order.shippedAt) }}</strong>
            </div>
            <div v-if="order.completedAt">
              <span>完成时间</span>
              <strong>{{ formatDateTime(order.completedAt) }}</strong>
            </div>
            <div v-if="order.cancelledAt">
              <span>取消时间</span>
              <strong>{{ formatDateTime(order.cancelledAt) }}</strong>
            </div>
          </div>
        </section>
      </div>

      <section v-if="order.logistics" class="detail-section">
        <div class="detail-section__head">
          <h5>物流信息</h5>
          <el-tag type="info" effect="plain" round>已发货</el-tag>
        </div>
        <div class="logistics-card">
          <div>
            <span>物流公司</span>
            <strong>{{ order.logistics.company }}</strong>
          </div>
          <div>
            <span>运单号</span>
            <strong class="tracking-no">{{ order.logistics.trackingNo }}</strong>
          </div>
          <div>
            <span>发货时间</span>
            <strong>{{ formatOptional(order.logistics.shippedAt) }}</strong>
          </div>
        </div>
      </section>

      <section v-if="order.status === 'cancelled'" class="detail-section">
        <div class="detail-section__head">
          <h5>取消信息</h5>
        </div>
        <p class="reason-text">{{ order.cancelReason || '—' }}</p>
      </section>

      <section v-if="order.status === 'refunded'" class="detail-section">
        <div class="detail-section__head">
          <h5>退款信息</h5>
          <el-tag type="danger" effect="plain" round>
            已退款 {{ formatCurrency(order.refundAmount) }}
          </el-tag>
        </div>
        <p class="reason-text">
          {{ order.refundReason || '—' }} · {{ formatOptional(order.refundedAt) }}
        </p>
      </section>

      <section v-if="order.remark" class="detail-section">
        <div class="detail-section__head">
          <h5>买家留言</h5>
        </div>
        <p class="reason-text">{{ order.remark }}</p>
      </section>
    </div>

    <template #footer>
      <el-button @click="visible = false">关闭</el-button>

      <template v-if="order">
        <template v-if="order.status === 'pending_payment'">
          <el-button
            v-permission="'order:cancel'"
            type="danger"
            plain
            :disabled="actionLoading"
            @click="emit('cancel', order)"
          >
            取消订单
          </el-button>
          <el-button
            v-permission="'order:pay'"
            type="primary"
            :disabled="actionLoading"
            @click="emit('pay', order)"
          >
            确认收款
          </el-button>
        </template>

        <template v-else-if="order.status === 'pending_shipment'">
          <el-button
            v-permission="'order:refund'"
            type="danger"
            plain
            :disabled="actionLoading"
            @click="emit('refund', order)"
          >
            退款处理
          </el-button>
          <el-button
            v-permission="'order:ship'"
            type="primary"
            :disabled="actionLoading"
            @click="emit('ship', order)"
          >
            确认发货
          </el-button>
        </template>

        <template v-else-if="order.status === 'shipping'">
          <el-button
            v-permission="'order:refund'"
            type="danger"
            plain
            :disabled="actionLoading"
            @click="emit('refund', order)"
          >
            退款处理
          </el-button>
          <el-button
            v-permission="'order:complete'"
            type="success"
            :disabled="actionLoading"
            @click="emit('complete', order)"
          >
            确认完成
          </el-button>
        </template>

        <el-button
          v-else-if="canRefundOrder(order.status)"
          v-permission="'order:refund'"
          type="danger"
          plain
          :disabled="actionLoading"
          @click="emit('refund', order)"
        >
          退款处理
        </el-button>
      </template>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed } from 'vue'
import { formatCurrency, formatDateTime } from '@/utils/format'
import {
  canRefundOrder,
  getOrderStatusLabel,
  getOrderStatusType,
  getPaymentMethodLabel
} from '@/constants/order'
import ProductImage from '@/views/product/components/ProductImage.vue'
import OrderStatusSteps from './OrderStatusSteps.vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  order: { type: Object, default: null },
  actionLoading: { type: Boolean, default: false }
})

const emit = defineEmits([
  'update:modelValue',
  'pay',
  'ship',
  'complete',
  'cancel',
  'refund'
])

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

function formatOptional(value) {
  return value ? formatDateTime(value) : '—'
}
</script>

<style scoped lang="scss">
.order-detail {
  padding-top: 2px;
}

.detail-profile {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 16px 18px;
  background: linear-gradient(135deg, #f3f7ff 0%, #f8fafd 100%);
  border: 1px solid #e6edfb;
  border-radius: var(--zy-radius-md);

  &__main {
    min-width: 0;

    p {
      margin-top: 7px;
      font-size: 12px;
      color: var(--zy-text-secondary);
      font-variant-numeric: tabular-nums;
    }
  }

  &__title {
    display: flex;
    align-items: center;
    gap: 10px;

    h4 {
      font-size: 16px;
      font-weight: 600;
      color: var(--zy-text-primary);
      font-variant-numeric: tabular-nums;
    }
  }

  &__amount {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 3px;
    flex-shrink: 0;

    span {
      font-size: 12px;
      color: var(--zy-text-secondary);
    }

    strong {
      font-size: 22px;
      font-weight: 700;
      color: var(--zy-primary);
      font-variant-numeric: tabular-nums;
    }
  }
}

.detail-steps {
  margin-top: 16px;
}

.detail-section {
  margin-top: 18px;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 10px;

    h5 {
      font-size: 13px;
      font-weight: 600;
      color: var(--zy-text-primary);
    }

    > span {
      font-size: 12px;
      color: var(--zy-text-secondary);
    }
  }
}

.receiver-card,
.logistics-card {
  padding: 12px 14px;
  background: #fafbfe;
  border: 1px solid var(--zy-border-light);
  border-radius: 10px;

  > div {
    display: flex;
    align-items: center;
    gap: 10px;

    strong {
      font-size: 13px;
      font-weight: 600;
      color: var(--zy-text-primary);
    }

    span {
      font-size: 12px;
      color: var(--zy-text-secondary);
    }
  }

  p {
    margin-top: 6px;
    font-size: 12.5px;
    line-height: 1.6;
    color: var(--zy-text-regular);
  }
}

.goods-list {
  overflow: hidden;
  border: 1px solid var(--zy-border-light);
  border-radius: 10px;
}

.goods-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;

  & + & {
    border-top: 1px solid var(--zy-border-light);
  }

  &__meta {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 4px;
    min-width: 0;

    strong {
      overflow: hidden;
      font-size: 13px;
      font-weight: 500;
      color: var(--zy-text-primary);
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    span {
      font-size: 11.5px;
      color: var(--zy-text-secondary);
    }
  }

  &__subtotal {
    flex-shrink: 0;
    font-size: 13px;
    font-weight: 600;
    color: var(--zy-text-primary);
    font-variant-numeric: tabular-nums;
  }
}

.detail-columns {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 22px;
}

.amount-list,
.info-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 12px 14px;
  background: #fafbfe;
  border: 1px solid var(--zy-border-light);
  border-radius: 10px;

  > div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;

    span {
      font-size: 12px;
      color: var(--zy-text-secondary);
    }

    strong {
      overflow: hidden;
      font-size: 12.5px;
      font-weight: 500;
      color: var(--zy-text-regular);
      text-align: right;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .is-discount {
    color: #dc2626;
  }
}

.amount-list__total {
  padding-top: 9px;
  border-top: 1px solid var(--zy-border-light);

  strong {
    font-size: 16px !important;
    font-weight: 700 !important;
    color: var(--zy-primary) !important;
  }
}

.logistics-card {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 36px;

  > div {
    flex-direction: column;
    align-items: flex-start;
    gap: 3px;
  }

  span {
    font-size: 11.5px;
    color: var(--zy-text-secondary);
  }

  .tracking-no {
    letter-spacing: 0.4px;
    font-variant-numeric: tabular-nums;
  }
}

.reason-text {
  padding: 11px 14px;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--zy-text-regular);
  background: #fafbfe;
  border: 1px solid var(--zy-border-light);
  border-radius: 10px;
}

:global(.order-detail-dialog .el-dialog__body) {
  max-height: 68vh;
  overflow-y: auto;
}

@media (max-width: 768px) {
  .detail-columns {
    grid-template-columns: minmax(0, 1fr);
  }

  .detail-profile {
    align-items: flex-start;
    flex-direction: column;
  }

  .detail-profile__amount {
    align-items: flex-start;
  }
}
</style>
