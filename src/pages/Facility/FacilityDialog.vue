<template>
   <RecordDialog
      ref="recordDialog"
      @after-leave="reset">
      <v-row no-gutters>
         <v-col md="4">
            <ListTitle v-bind:header="t('app.name')" />
         </v-col>
         <v-col md="8">
            <v-text-field
               v-model="facility.name"
               v-bind:rules="[appRules.required()]"
               v-ucwords />
         </v-col>

         <v-col md="4">
            <ListTitle header="Firma" />
         </v-col>
         <v-col md="8">
            <SelectInput
               v-model="facility.company_id"
               v-bind:items="companyAll"
               v-bind:loading="companyLoading"
               v-bind:rules="[appRules.required()]"
               item-title="name"
               item-value="id" />
         </v-col>
      </v-row>
   </RecordDialog>
</template>

<script lang="ts" setup>
import SelectInput from "@/components/Form/SelectInput.vue";
import RecordDialog from "@/components/Layout/Dialog/RecordDialog.vue";
import ListTitle from "@/components/List/ListTitle.vue";
import { useGetCompanyAll } from "@/services/CompanyService";
import { IFacility, IFacilityStore, useCreateFacility, useGetFacilityById, useUpdateFacility } from "@/services/FacilityService";

// hooks
const { t } = useI18n();
const snackbarStore = useSnackbarStore();

// states
const facilityInitial = {} as IFacility;
const facility = ref({ ...facilityInitial });
const facilityId = computed(() => facility.value.id);
const enabled = computed(() => !!facilityId.value);
const recordDialog = ref<InstanceType<typeof RecordDialog>>();

// services
const { isLoading } = useGetFacilityById({
   enabled: enabled,
   params: {
      id: facilityId
   },
   onSuccess: (item) => {
      facility.value = { ...item };
   }
});
const { mutateAsync: createFacility } = useCreateFacility();
const { mutateAsync: updateFacility } = useUpdateFacility();
const { data: companyAll, isLoading: companyLoading } = useGetCompanyAll();

// handlers
const open = async (item?: IFacility, name?: string) => {
   try {
      if (item?.id) {
         facility.value.id = item?.id;
      }

      if (name) {
         facility.value.name = name;
      }

      const confirm = await recordDialog.value?.open({
         width: 800,
         title: enabled.value ? t("app.facilityUpdate") : t("app.facilityCreate"),
         loading: isLoading
      });

      if (confirm) {
         const payload: IFacilityStore = {
            id: facility.value.id,
            company_id: facility.value.company_id,
            name: facility.value.name
         };

         if (enabled.value) {
            await updateFacility(payload);
            snackbarStore.success(t("app.recordUpdated"));
         } else {
            await createFacility(payload);
            snackbarStore.success(t("app.recordCreated"));
         }
      }
   } catch (error) {
      snackbarStore.error(error);
   } finally {
      recordDialog.value?.close();
   }
};

const reset = () => {
   facility.value = { ...facilityInitial };
};

defineExpose({ open, isLoading });
</script>
