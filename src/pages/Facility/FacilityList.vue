<template>
   <Container v-bind:loading="isLoading">
      <Header>
         <template v-slot:title>{{ t("app.facilityList") }}</template>
         <template v-slot:append>
            <SearchInput v-model="filter" />
            <v-btn
               v-bind:disabled="isLoading"
               v-bind:text="t('app.add')"
               color="primary"
               density="default"
               variant="flat"
               @click="facilityDialog?.open()" />
         </template>
      </Header>

      <Content>
         <DataTable
            v-bind:filter="filter"
            v-bind:headers="headers"
            v-bind:items="facilityAll"
            @row-delete="deleteHandler"
            @row-edit="facilityDialog?.open($event)" />
      </Content>

      <FacilityDialog ref="facilityDialog" />
   </Container>
</template>

<script lang="ts" setup>
import SearchInput from "@/components/Form/SearchInput.vue";
import Container from "@/components/Page/Container.vue";
import Content from "@/components/Page/Content.vue";
import Header from "@/components/Page/Header.vue";
import DataTable from "@/components/Table/DataTable.vue";
import { IFacility, useDeleteFacility, useGetFacilityAll } from "@/services/FacilityService";
const FacilityDialog = defineAsyncComponent(() => import("@/pages/Facility/FacilityDialog.vue"));

// hooks
const { t } = useI18n();
const confirmStore = useConfirmStore();
const snackbarStore = useSnackbarStore();

// states
const filter = ref();
const headers = computed((): THeader<IFacility>[] => [
   { title: t("app.name"), minWidth: 250, key: "name" },
   { title: t("app.createDate"), key: "created_at", width: 150, date: "fullDate" },
   { title: t("app.updateDate"), key: "updated_at", width: 150, date: "fullDate" },
   { key: "actions", width: 60 }
]);
const facilityDialog = ref<InstanceType<typeof FacilityDialog>>();

// services
const { data: facilityAll, isLoading } = useGetFacilityAll();
const { mutateAsync: deleteFacility } = useDeleteFacility();

// handlers
const deleteHandler = async (item: IFacility) => {
   try {
      const confirm = await confirmStore.open({
         title: t("app.confirm"),
         content: t("app.deleteRecord")
      });

      if (confirm) {
         await deleteFacility({ id: item.id });
         snackbarStore.success(t("app.recordDeleted"));
      }
   } catch (error) {
      snackbarStore.error(error);
   } finally {
      confirmStore.close();
   }
};
</script>
