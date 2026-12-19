<template>
   <Container v-bind:loading="isLoading && isFirst">
      <Header>
         <template v-slot:title>{{ t("app.procedureList") }}</template>
         <template v-slot:append>
            <SearchInput
               v-model="filter"
               v-bind:leading="false" />
            <v-btn
               v-bind:disabled="isLoading"
               v-bind:text="t('app.add')"
               v-bind:to="{ name: 'procedureCreate' }"
               color="primary"
               density="default"
               variant="flat" />
         </template>
      </Header>

      <Content>
         <DataTable
            v-model:items-length="itemsLength"
            v-model:items-per-page="itemsPerPage"
            v-model:page="currentPage"
            v-model:sortBy="sortBy"
            v-bind:headers="headers"
            v-bind:items="procedureAll"
            v-bind:loading="isLoading"
            v-bind:search="filter"
            v-bind:skeleton="false"
            @row-click="(item) => $router.push({ name: 'procedureDetail', params: { id: item.id } })"
            @row-delete="deleteHandler">
            <template v-slot:item.status="{ item }">
               <v-chip
                  v-bind:color="item.status ? 'success' : undefined"
                  v-bind:text="item.status ? t('app.done') : t('app.notDone')" />
            </template>

            <template v-slot:item.facility.name="{ item }">
              {{  item.facility.company_name + " - " + item.facility.name }}
            </template>
         </DataTable>
      </Content>
   </Container>
</template>

<script lang="ts" setup>
import SearchInput from "@/components/Form/SearchInput.vue";
import Container from "@/components/Page/Container.vue";
import Content from "@/components/Page/Content.vue";
import Header from "@/components/Page/Header.vue";
import DataTable from "@/components/Table/DataTable.vue";
import { IProcedure, useDeleteProcedure, useGetProcedureAll } from "@/services/ProcedureService";

// hooks
const { t } = useI18n();
const confirmStore = useConfirmStore();
const snackbarStore = useSnackbarStore();

// states
const filter = ref();
const headers = computed((): THeader<IProcedure>[] => [
   { title: t("app.reference"), width: 125, key: "reference" },
   { title: t("app.procedureNo"), width: 100, key: "no" },
   { title: t("app.facility"), minWidth: 150, key: "facility.name" },
   { title: t("app.unit"), minWidth: 150, key: "unit" },
   { title: t("app.status"), key: "status", width: 100 },
   { title: t("app.createDate"), key: "created_at", width: 150, date: "fullDate" },
   { title: t("app.updateDate"), key: "updated_at", width: 150, date: "fullDate" },
   { key: "actions", width: 60 }
]);
const sortBy = ref<any[]>([]);
const itemsPerPage = ref(25);
const itemsLength = ref(0);
const currentPage = ref(1);

// services
const procedureAll = ref<IProcedure[]>([]);
const { isLoading, isFirst } = useGetProcedureAll({
   params: {
      page: currentPage,
      limit: itemsPerPage,
      filter: filter,
      sortBy: computed(() => sortBy.value[0]?.key),
      orderBy: computed(() => sortBy.value[0]?.order)
   },
   onSuccess(response) {
      procedureAll.value = response.data;
      itemsLength.value = response.meta.total;
   }
});
const { mutateAsync: deleteProcedure } = useDeleteProcedure();

// handlers
const deleteHandler = async (item: IProcedure) => {
   try {
      const confirm = await confirmStore.open({
         title: t("app.confirm"),
         content: t("app.deleteRecord")
      });

      if (confirm) {
         await deleteProcedure({ id: item.id });
         snackbarStore.success(t("app.recordDeleted"));
      }
   } catch (error) {
      snackbarStore.error(error);
   } finally {
      confirmStore.close();
   }
};
</script>
