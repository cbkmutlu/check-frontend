<template>
   <Container v-bind:loading="isLoading">
      <Header>
         <template v-slot:title>{{ t("app.equipmentList") }}</template>
         <template v-slot:append>
            <SearchInput v-model="filter" />
            <v-btn
               v-bind:disabled="isLoading"
               v-bind:text="t('app.add')"
               color="primary"
               density="default"
               variant="flat"
               @click="equipmentDialog?.open()" />
         </template>
      </Header>

      <Content>
         <DataTable
            v-bind:filter="filter"
            v-bind:headers="headers"
            v-bind:items="equipmentAll"
            v-bind:sortBy="sortBy"
            @row-delete="deleteHandler"
            @row-edit="equipmentDialog?.open($event)">
            <template v-slot:item.name="{ item }">
               <div class="flex items-center">
                  <FallbackAvatar
                     v-bind:image="item.image"
                     class="me-2" />
                  {{ item.name }}
               </div>
            </template>

            <template v-slot:item.source_list="{ item }">
               {{ item.source_list && item.source_list.map((source: any) => source.name).join(", ") }}
            </template>
         </DataTable>
      </Content>

      <EquipmentDialog ref="equipmentDialog" />
   </Container>
</template>

<script lang="ts" setup>
import FallbackAvatar from "@/components/Avatar/FallbackAvatar.vue";
import SearchInput from "@/components/Form/SearchInput.vue";
import Container from "@/components/Page/Container.vue";
import Content from "@/components/Page/Content.vue";
import Header from "@/components/Page/Header.vue";
import DataTable from "@/components/Table/DataTable.vue";
import { IEquipment, useDeleteEquipment, useGetEquipmentAll } from "@/services/EquipmentService";
const EquipmentDialog = defineAsyncComponent(() => import("@/pages/Equipment/EquipmentDialog.vue"));

// hooks
const { t } = useI18n();
const snackbarStore = useSnackbarStore();
const confirmStore = useConfirmStore();

// states
const filter = ref();
const headers = computed((): THeader<IEquipment>[] => [
   { title: t("app.name"), minWidth: 250, key: "name" },
   { title: t("app.description"), minWidth: 250, key: "description" },
   { title: t("app.source", 2), minWidth: 200, key: "source_list" },
   { title: t("app.createDate"), key: "created_at", width: 150, date: "fullDate" },
   { title: t("app.updateDate"), key: "updated_at", width: 150, date: "fullDate" },
   { key: "actions", width: 60 }
]);
const sortBy = ref([]);
const equipmentDialog = ref<InstanceType<typeof EquipmentDialog>>();

// services
const { data: equipmentAll, isLoading } = useGetEquipmentAll();
const { mutateAsync: deleteEquipment } = useDeleteEquipment();

// handlers
const deleteHandler = async (item: IEquipment) => {
   try {
      const confirm = await confirmStore.open({
         title: t("app.confirm"),
         content: t("app.deleteRecord")
      });

      if (confirm) {
         await deleteEquipment({ id: item.id });
         snackbarStore.success(t("app.recordDeleted"));
      }
   } catch (error) {
      snackbarStore.error(error);
   } finally {
      confirmStore.close();
   }
};
</script>
