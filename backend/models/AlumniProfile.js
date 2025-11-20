'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class AlumniProfile extends Model {
    static associate(models) {
      if (models.User) {
        AlumniProfile.belongsTo(models.User, {
          foreignKey: 'user_id',
          as: 'user'
        });
      }
    }
  }
  
  AlumniProfile.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true
    },
    student_id: {
      type: DataTypes.STRING(50)
    },
    batch_year: {
      type: DataTypes.INTEGER
    },
    graduation_date: {
      type: DataTypes.DATEONLY
    },
    department: {
      type: DataTypes.STRING(100)
    },
    degree: {
      type: DataTypes.STRING(100)
    },
    current_company: {
      type: DataTypes.STRING(200)
    },
    current_position: {
      type: DataTypes.STRING(200)
    },
    location_city: {
      type: DataTypes.STRING(100)
    },
    location_state: {
      type: DataTypes.STRING(100)
    },
    location_country: {
      type: DataTypes.STRING(100),
      defaultValue: 'India'
    },
    bio: {
      type: DataTypes.TEXT
    },
    skills: {
      type: DataTypes.TEXT  // Using TEXT instead of JSON for compatibility
    },
    linkedin_url: {
      type: DataTypes.STRING(500)
    },
    profile_image: {
      type: DataTypes.STRING(500)
    },
    is_profile_public: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    sequelize,
    modelName: 'AlumniProfile',
    tableName: 'alumni_profiles',
    underscored: true,
    timestamps: true
  });
  
  return AlumniProfile;
};
