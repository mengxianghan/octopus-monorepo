<script setup lang="ts">
import { onHide, onLaunch, onShow } from '@dcloudio/uni-app'
import { useAppStore } from '@/store/app'
import { onAppInit } from '@/utils'

const appStore = useAppStore()

onLaunch(() => {
  appStore.init().then(() => onAppInit())
})
onShow(() => {
})
onHide(() => {
})
</script>

<style lang="scss">

</style>
